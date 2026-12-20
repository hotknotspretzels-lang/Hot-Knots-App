#!/usr/bin/env node
// Idempotent loader for event_results from the scorecard CSV.
// Does not run unless you pass --write. Never point this at production
// unless you intend to upsert those rows.
//
//   node scripts/seed-event-results.mjs --sql
//   node scripts/seed-event-results.mjs --write
//
// --write needs NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.

import { readFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { createClient } from "@supabase/supabase-js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const defaultCsv = join(__dirname, "data", "event_scorecard.csv");

const SPOT_RULES = [
  {
    key: "park-plaza-lunch",
    name: "Park Plaza Lunch",
    test: (value) => /park plaza/.test(value) && /lunch/.test(value),
  },
  {
    key: "park-plaza-evening",
    name: "Park Plaza Evening",
    test: (value) =>
      /park plaza/.test(value) && /(evening|office|jingle|night|dinner)/.test(value),
  },
  { key: "lowe-mill", name: "Lowe Mill", test: (value) => /lowe mill/.test(value) },
  {
    key: "rocket-city-cookout",
    name: "Rocket City Cookout",
    test: (value) => /rocket city/.test(value),
  },
  {
    key: "christkindl-orion",
    name: "Christkindl Market at the Orion",
    test: (value) => /christkindl|orion/.test(value),
  },
];

function parseArgs(argv) {
  const args = { csv: defaultCsv, sql: false, write: false };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--csv") args.csv = argv[++i];
    else if (argv[i] === "--sql") args.sql = true;
    else if (argv[i] === "--write") args.write = true;
  }
  return args;
}

function parseCsv(text) {
  const rows = [];
  let current = "";
  let row = [];
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const next = text[i + 1];
    if (inQuotes) {
      if (char === '"' && next === '"') {
        current += '"';
        i++;
      } else if (char === '"') inQuotes = false;
      else current += char;
      continue;
    }
    if (char === '"') inQuotes = true;
    else if (char === ",") {
      row.push(current);
      current = "";
    } else if (char === "\n") {
      row.push(current);
      rows.push(row);
      row = [];
      current = "";
    } else if (char !== "\r") current += char;
  }
  if (current.length > 0 || row.length > 0) {
    row.push(current);
    rows.push(row);
  }
  const [header, ...body] = rows.filter((entry) => entry.some((cell) => cell.trim()));
  if (!header) return [];
  return body.map((cells) => {
    const record = {};
    header.forEach((key, index) => {
      record[key] = cells[index] ?? "";
    });
    return record;
  });
}

function num(value) {
  if (value == null || String(value).trim() === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

function resolveSpot(eventName) {
  const haystack = eventName.toLowerCase();
  for (const rule of SPOT_RULES) {
    if (rule.test(haystack)) return { spot_key: rule.key, spot_name: rule.name };
  }
  return { spot_key: slugify(eventName) || "unknown-spot", spot_name: eventName };
}

function parseUnits(raw) {
  if (!raw?.trim()) return {};
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

function parseBestSeller(raw) {
  const match = String(raw ?? "").match(/\('([^']+)',\s*(\d+)\)/);
  if (match) return `${match[1]} (${match[2]})`;
  return String(raw ?? "").trim() || null;
}

function feeStatus(note) {
  const upper = String(note ?? "").toUpperCase();
  if (!upper) return null;
  if (upper.includes("ESTIMATE")) return "estimate";
  if (upper.includes("CONFIRMED")) return "confirmed";
  return "estimate";
}

function asTime(value) {
  if (!value?.trim()) return null;
  return value.length === 5 ? `${value}:00` : value;
}

function suggestedVerdict(spotKey, netPerHour, history) {
  if (netPerHour == null) return { verdict: null, verdict_note: null };
  const first = history[0];
  const sliding = history.length >= 3 && netPerHour < first * 0.55;
  if (spotKey === "park-plaza-lunch") {
    if (netPerHour < 28) {
      return {
        verdict: "drop",
        verdict_note:
          history.length >= 3
            ? "Lunch net/hr has slid from the low $60s into the mid $20s."
            : `This lunch run made $${netPerHour.toFixed(0)}/hr.`,
      };
    }
    if (netPerHour < 40 || sliding) {
      return {
        verdict: "repeat_with_changes",
        verdict_note: "Still profitable, but lunch traffic is thinning out.",
      };
    }
    return { verdict: "repeat", verdict_note: "Strong lunch ticket with no booth fee." };
  }
  if (spotKey === "rocket-city-cookout") {
    if (netPerHour < 40) {
      return {
        verdict: "repeat_with_changes",
        verdict_note: "Evening street-lot sales cooled after the first two visits.",
      };
    }
    return { verdict: "repeat", verdict_note: "Solid street-lot night with a light fee." };
  }
  if (netPerHour >= 60) return { verdict: "repeat", verdict_note: "High net profit per hour." };
  if (netPerHour >= 40) {
    return {
      verdict: "repeat_with_changes",
      verdict_note: "Worth another look with a tighter plan.",
    };
  }
  return {
    verdict: "drop",
    verdict_note: "Net profit per hour is too thin to keep booking.",
  };
}

function rowToResult(row, historyBySpot) {
  if (!row.orders || !row.net_sales_pretax) return null;
  const spot = resolveSpot(row.event);
  const netPerHour = num(row.net_profit_per_hr_box46);
  const history = historyBySpot.get(spot.spot_key) ?? [];
  if (netPerHour != null) history.push(netPerHour);
  historyBySpot.set(spot.spot_key, history);
  const suggested = suggestedVerdict(spot.spot_key, netPerHour, history);
  const flags = [];
  if (row.calendar_status) flags.push(row.calendar_status);
  if (row.hours_note && row.hours_note !== "calendar") flags.push(row.hours_note);
  if ((row.booth_fee_status ?? "").toUpperCase().includes("ESTIMATE")) {
    flags.push("booth fee estimate");
  }
  flags.push("food cost estimate");

  return {
    ...spot,
    event_type: row.type || "other",
    event_date: row.date,
    event_name: row.event,
    scheduled_start: asTime(row.cal_start),
    scheduled_end: asTime(row.cal_end),
    scheduled_hours: num(row.hours),
    actual_hours: null,
    orders: num(row.orders),
    card_orders: num(row.card_orders),
    cash_orders: num(row.cash_orders),
    gross_sales: num(row.gross_sales_pretax),
    net_sales: num(row.net_sales_pretax),
    discounts: num(row.discounts),
    tax: num(row.tax),
    tips: num(row.tips),
    refunds: num(row.refunds),
    square_fees: num(row.square_fees),
    booth_fee: num(row.booth_fee),
    booth_fee_status: feeStatus(row.booth_fee_status),
    booth_fee_note: row.booth_fee_status || null,
    food_pkg_cost: num(row.food_pkg_cost_est_box46),
    food_cost_pct: num(row.food_cost_pct_box46),
    food_cost_status: "estimate",
    net_profit: num(row.net_profit_box46),
    net_profit_per_hour: netPerHour,
    sales_per_hour: num(row.net_sales_per_hr),
    avg_ticket: num(row.avg_ticket_pretax),
    first_sale: asTime(row.first_sale),
    last_sale: asTime(row.last_sale),
    active_sales_window_hours: num(row.sales_window_hrs),
    units_sold: parseUnits(row.units),
    addon_units: num(row.addon_units),
    addon_revenue: num(row.addon_revenue),
    best_seller: parseBestSeller(row.best_seller),
    knots_brought: null,
    knots_wasted: null,
    verdict: suggested.verdict,
    verdict_note: suggested.verdict_note,
    flags,
    source: "event_scorecard.csv",
    notes: row.hours_note && row.hours_note !== "calendar" ? row.hours_note : null,
  };
}

function sqlLiteral(value) {
  if (value == null) return "null";
  if (typeof value === "number") return String(value);
  if (typeof value === "object") return `'${JSON.stringify(value).replace(/'/g, "''")}'::jsonb`;
  if (Array.isArray(value)) {
    return `array[${value.map((item) => sqlLiteral(item)).join(", ")}]::text[]`;
  }
  return `'${String(value).replace(/'/g, "''")}'`;
}

function toSql(rows) {
  const columns = [
    "spot_key",
    "spot_name",
    "event_type",
    "event_date",
    "event_name",
    "scheduled_start",
    "scheduled_end",
    "scheduled_hours",
    "actual_hours",
    "orders",
    "card_orders",
    "cash_orders",
    "gross_sales",
    "net_sales",
    "discounts",
    "tax",
    "tips",
    "refunds",
    "square_fees",
    "booth_fee",
    "booth_fee_status",
    "booth_fee_note",
    "food_pkg_cost",
    "food_cost_pct",
    "food_cost_status",
    "net_profit",
    "net_profit_per_hour",
    "sales_per_hour",
    "avg_ticket",
    "first_sale",
    "last_sale",
    "active_sales_window_hours",
    "units_sold",
    "addon_units",
    "addon_revenue",
    "best_seller",
    "knots_brought",
    "knots_wasted",
    "verdict",
    "verdict_note",
    "flags",
    "source",
    "notes",
  ];

  const statements = rows.map((row) => {
    const values = columns.map((column) => {
      if (column === "flags") {
        return `array[${row.flags.map((item) => sqlLiteral(item)).join(", ")}]::text[]`;
      }
      return sqlLiteral(row[column]);
    });
    const updates = columns
      .filter((column) => column !== "event_date" && column !== "event_name")
      .map((column) => `${column} = excluded.${column}`)
      .join(",\n  ");
    return `insert into public.event_results (${columns.join(", ")})
values (${values.join(", ")})
on conflict (event_date, event_name) do update set
  ${updates};`;
  });

  return statements.join("\n\n");
}

async function writeRows(rows) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error(
      "Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY before --write.",
    );
  }
  const supabase = createClient(url, key, { auth: { persistSession: false } });
  const { error } = await supabase.from("event_results").upsert(rows, {
    onConflict: "event_date,event_name",
  });
  if (error) throw error;
}

const args = parseArgs(process.argv.slice(2));
if (!args.sql && !args.write) {
  console.error("Pass --sql to print upsert SQL, or --write to upsert with the service role.");
  process.exit(1);
}

const historyBySpot = new Map();
const results = parseCsv(readFileSync(args.csv, "utf8"))
  .map((row) => rowToResult(row, historyBySpot))
  .filter(Boolean);

if (args.sql) {
  process.stdout.write(`${toSql(results)}\n`);
}

if (args.write) {
  await writeRows(results);
  console.error(`Upserted ${results.length} event_results rows.`);
}
