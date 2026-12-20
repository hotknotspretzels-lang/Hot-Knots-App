import type {
  CostFigureStatus,
  EventResult,
  EventResultType,
  EventVerdict,
} from "@/lib/types";
import { resolveSpot } from "@/lib/event-results";

export type ScorecardRow = Record<string, string>;

function parseCsv(text: string): ScorecardRow[] {
  const rows: string[][] = [];
  let current = "";
  let row: string[] = [];
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const next = text[i + 1];
    if (inQuotes) {
      if (char === '"' && next === '"') {
        current += '"';
        i++;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        current += char;
      }
      continue;
    }
    if (char === '"') {
      inQuotes = true;
    } else if (char === ",") {
      row.push(current);
      current = "";
    } else if (char === "\n") {
      row.push(current);
      rows.push(row);
      row = [];
      current = "";
    } else if (char !== "\r") {
      current += char;
    }
  }
  if (current.length > 0 || row.length > 0) {
    row.push(current);
    rows.push(row);
  }

  const [header, ...body] = rows.filter((entry) => entry.some((cell) => cell.trim()));
  if (!header) return [];
  return body.map((cells) => {
    const record: ScorecardRow = {};
    header.forEach((key, index) => {
      record[key] = cells[index] ?? "";
    });
    return record;
  });
}

function num(value: string | undefined): number | null {
  if (value == null || value.trim() === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function parseUnits(raw: string): Record<string, number> {
  if (!raw.trim()) return {};
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const out: Record<string, number> = {};
    for (const [key, value] of Object.entries(parsed)) {
      const n = Number(value);
      if (Number.isFinite(n)) out[key] = n;
    }
    return out;
  } catch {
    return {};
  }
}

function parseBestSeller(raw: string): string | null {
  const match = raw.match(/\('([^']+)',\s*(\d+)\)/);
  if (match) return `${match[1]} (${match[2]})`;
  return raw.trim() || null;
}

function feeStatus(note: string): CostFigureStatus | null {
  const upper = note.toUpperCase();
  if (!note.trim()) return null;
  if (upper.includes("ESTIMATE")) return "estimate";
  if (upper.includes("CONFIRMED")) return "confirmed";
  return "estimate";
}

function asTime(value: string): string | null {
  if (!value.trim()) return null;
  return value.length === 5 ? `${value}:00` : value;
}

function resultId(date: string, name: string): string {
  return `${date}__${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
}

function suggestedVerdict(
  spotKey: string,
  netPerHour: number | null,
  history: number[],
): { verdict: EventVerdict | null; note: string | null } {
  if (netPerHour == null) return { verdict: null, note: null };
  const first = history[0];
  const sliding = history.length >= 3 && netPerHour < first * 0.55;

  if (spotKey === "park-plaza-lunch") {
    if (netPerHour < 28) {
      return {
        verdict: "drop",
        note:
          history.length >= 3
            ? "Lunch net/hr has slid from the low $60s into the mid $20s."
            : `This lunch run made $${netPerHour.toFixed(0)}/hr.`,
      };
    }
    if (netPerHour < 40 || sliding) {
      return {
        verdict: "repeat_with_changes",
        note: "Still profitable, but lunch traffic is thinning out.",
      };
    }
    return { verdict: "repeat", note: "Strong lunch ticket with no booth fee." };
  }

  if (spotKey === "rocket-city-cookout") {
    if (netPerHour < 40) {
      return {
        verdict: "repeat_with_changes",
        note: "Evening street-lot sales cooled after the first two visits.",
      };
    }
    return { verdict: "repeat", note: "Solid street-lot night with a light fee." };
  }

  if (netPerHour >= 60) {
    return { verdict: "repeat", note: "High net profit per hour." };
  }
  if (netPerHour >= 40) {
    return { verdict: "repeat_with_changes", note: "Worth another look with a tighter plan." };
  }
  return { verdict: "drop", note: "Net profit per hour is too thin to keep booking." };
}

export function isCompletedScorecardRow(row: ScorecardRow): boolean {
  return Boolean(row.orders && row.net_sales_pretax);
}

export function scorecardRowToResult(
  row: ScorecardRow,
  historyBySpot: Map<string, number[]>,
): EventResult | null {
  if (!isCompletedScorecardRow(row)) return null;

  const { spotKey, spotName } = resolveSpot(row.event);
  const netPerHour = num(row.net_profit_per_hr_box46);
  const history = historyBySpot.get(spotKey) ?? [];
  if (netPerHour != null) history.push(netPerHour);
  historyBySpot.set(spotKey, history);
  const suggested = suggestedVerdict(spotKey, netPerHour, history);

  const flags: string[] = [];
  if (row.calendar_status) flags.push(row.calendar_status);
  if (row.hours_note && row.hours_note !== "calendar") flags.push(row.hours_note);
  if ((row.booth_fee_status ?? "").toUpperCase().includes("ESTIMATE")) {
    flags.push("booth fee estimate");
  }
  flags.push("food cost estimate");

  const now = "2026-12-20T00:00:00.000Z";

  return {
    id: resultId(row.date, row.event),
    event_id: null,
    event_day_id: null,
    spot_key: spotKey,
    spot_name: spotName,
    event_type: (row.type || "other") as EventResultType,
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
    booth_fee_status: feeStatus(row.booth_fee_status ?? ""),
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
    units_sold: parseUnits(row.units ?? ""),
    addon_units: num(row.addon_units),
    addon_revenue: num(row.addon_revenue),
    best_seller: parseBestSeller(row.best_seller ?? ""),
    knots_brought: null,
    knots_wasted: null,
    verdict: suggested.verdict,
    verdict_note: suggested.note,
    flags,
    source: "event_scorecard.csv",
    notes: row.hours_note && row.hours_note !== "calendar" ? row.hours_note : null,
    created_at: now,
    updated_at: now,
  };
}

export function parseScorecardCsv(text: string): {
  results: EventResult[];
  upcoming: ScorecardRow[];
} {
  const rows = parseCsv(text);
  const historyBySpot = new Map<string, number[]>();
  const results: EventResult[] = [];
  const upcoming: ScorecardRow[] = [];

  for (const row of rows) {
    const result = scorecardRowToResult(row, historyBySpot);
    if (result) results.push(result);
    else upcoming.push(row);
  }

  results.sort((a, b) => a.event_date.localeCompare(b.event_date));
  return { results, upcoming };
}
