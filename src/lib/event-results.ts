import type {
  CostFigureStatus,
  Event,
  EventResult,
  EventResultType,
  EventVerdict,
} from "@/lib/types";

export type SpotSummary = {
  spotKey: string;
  spotName: string;
  eventType: EventResultType;
  verdict: EventVerdict | null;
  verdictNote: string | null;
  runCount: number;
  weightedNetPerHour: number | null;
  latestNetPerHour: number | null;
  latestDate: string;
  totalNetProfit: number;
  avgSales: number | null;
  boothFeePct: number | null;
  boothFeeStatus: CostFigureStatus | null;
  foodCostStatus: CostFigureStatus | null;
  profitStatus: CostFigureStatus | null;
  trend: { date: string; netPerHour: number | null; netSales: number | null }[];
  runs: EventResult[];
};

export type Benchmarks = {
  allNetPerHour: number | null;
  nonFestivalNetPerHour: number | null;
  allAvgSales: number | null;
  nonFestivalAvgSales: number | null;
  allCount: number;
  nonFestivalCount: number;
};

const SPOT_RULES: { key: string; name: string; test: (value: string) => boolean }[] =
  [
    {
      key: "park-plaza-lunch",
      name: "Park Plaza Lunch",
      test: (value) => /park plaza/.test(value) && /lunch/.test(value),
    },
    {
      key: "park-plaza-evening",
      name: "Park Plaza Evening",
      test: (value) =>
        /park plaza/.test(value) &&
        /(evening|office|jingle|night|dinner)/.test(value),
    },
    {
      key: "lowe-mill",
      name: "Lowe Mill",
      test: (value) => /lowe mill/.test(value),
    },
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

export function slugifySpot(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

export function resolveSpot(
  eventName: string,
  location?: string | null,
): { spotKey: string; spotName: string } {
  const haystack = `${eventName} ${location ?? ""}`.toLowerCase();
  for (const rule of SPOT_RULES) {
    if (rule.test(haystack)) return { spotKey: rule.key, spotName: rule.name };
  }
  return { spotKey: slugifySpot(eventName) || "unknown-spot", spotName: eventName };
}

export function matchSpotForEvent(
  event: Pick<Event, "name" | "location">,
  spots: SpotSummary[],
): SpotSummary | null {
  const resolved = resolveSpot(event.name, event.location);
  return spots.find((spot) => spot.spotKey === resolved.spotKey) ?? null;
}

export function hoursForRun(run: EventResult): number | null {
  return run.actual_hours ?? run.scheduled_hours;
}

export function profitStatusForRun(run: EventResult): CostFigureStatus | null {
  if (run.booth_fee_status === "estimate" || run.food_cost_status === "estimate") {
    return "estimate";
  }
  if (run.booth_fee_status === "confirmed" && run.food_cost_status === "confirmed") {
    return "confirmed";
  }
  return run.food_cost_status ?? run.booth_fee_status;
}

function num(value: unknown): number | null {
  if (value == null || value === "") return null;
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : null;
}

function unitsSold(value: unknown): Record<string, number> {
  if (!value) return {};
  if (typeof value === "string") {
    try {
      return unitsSold(JSON.parse(value));
    } catch {
      return {};
    }
  }
  if (typeof value !== "object") return {};
  const out: Record<string, number> = {};
  for (const [key, raw] of Object.entries(value as Record<string, unknown>)) {
    const n = num(raw);
    if (n != null) out[key] = n;
  }
  return out;
}

export function normalizeEventResult(row: Record<string, unknown>): EventResult {
  return {
    id: String(row.id ?? ""),
    event_id: row.event_id ? String(row.event_id) : null,
    event_day_id: row.event_day_id ? String(row.event_day_id) : null,
    spot_key: String(row.spot_key ?? ""),
    spot_name: String(row.spot_name ?? ""),
    event_type: (row.event_type as EventResultType) ?? "other",
    event_date: String(row.event_date ?? ""),
    event_name: String(row.event_name ?? ""),
    scheduled_start: row.scheduled_start ? String(row.scheduled_start).slice(0, 8) : null,
    scheduled_end: row.scheduled_end ? String(row.scheduled_end).slice(0, 8) : null,
    scheduled_hours: num(row.scheduled_hours),
    actual_hours: num(row.actual_hours),
    orders: num(row.orders),
    card_orders: num(row.card_orders),
    cash_orders: num(row.cash_orders),
    gross_sales: num(row.gross_sales),
    net_sales: num(row.net_sales),
    discounts: num(row.discounts),
    tax: num(row.tax),
    tips: num(row.tips),
    refunds: num(row.refunds),
    square_fees: num(row.square_fees),
    booth_fee: num(row.booth_fee),
    booth_fee_status: (row.booth_fee_status as CostFigureStatus | null) ?? null,
    booth_fee_note: row.booth_fee_note ? String(row.booth_fee_note) : null,
    food_pkg_cost: num(row.food_pkg_cost),
    food_cost_pct: num(row.food_cost_pct),
    food_cost_status: (row.food_cost_status as CostFigureStatus | null) ?? null,
    net_profit: num(row.net_profit),
    net_profit_per_hour: num(row.net_profit_per_hour),
    sales_per_hour: num(row.sales_per_hour),
    avg_ticket: num(row.avg_ticket),
    first_sale: row.first_sale ? String(row.first_sale).slice(0, 8) : null,
    last_sale: row.last_sale ? String(row.last_sale).slice(0, 8) : null,
    active_sales_window_hours: num(row.active_sales_window_hours),
    units_sold: unitsSold(row.units_sold),
    addon_units: num(row.addon_units),
    addon_revenue: num(row.addon_revenue),
    best_seller: row.best_seller ? String(row.best_seller) : null,
    knots_brought: num(row.knots_brought),
    knots_wasted: num(row.knots_wasted),
    verdict: (row.verdict as EventVerdict | null) ?? null,
    verdict_note: row.verdict_note ? String(row.verdict_note) : null,
    flags: Array.isArray(row.flags) ? row.flags.map(String) : [],
    source: row.source ? String(row.source) : null,
    notes: row.notes ? String(row.notes) : null,
    created_at: String(row.created_at ?? ""),
    updated_at: String(row.updated_at ?? ""),
  };
}

export function isMissingEventResultsTable(error: {
  code?: string;
  message?: string;
} | null): boolean {
  if (!error) return false;
  const message = (error.message ?? "").toLowerCase();
  return (
    error.code === "PGRST205" ||
    error.code === "42P01" ||
    message.includes("event_results") ||
    message.includes("schema cache")
  );
}

function weightedNetPerHour(runs: EventResult[]): number | null {
  let profit = 0;
  let hours = 0;
  for (const run of runs) {
    const h = hoursForRun(run);
    if (run.net_profit == null || h == null || h <= 0) continue;
    profit += run.net_profit;
    hours += h;
  }
  return hours > 0 ? profit / hours : null;
}

function combinedStatus(
  runs: EventResult[],
  pick: (run: EventResult) => CostFigureStatus | null,
): CostFigureStatus | null {
  const statuses = runs.map(pick).filter(Boolean) as CostFigureStatus[];
  if (statuses.length === 0) return null;
  return statuses.some((status) => status === "estimate") ? "estimate" : "confirmed";
}

function deriveSpotVerdict(runs: EventResult[]): {
  verdict: EventVerdict | null;
  note: string | null;
} {
  const latest = runs[runs.length - 1];
  if (latest?.verdict) {
    return { verdict: latest.verdict, note: latest.verdict_note };
  }

  const rates = runs
    .map((run) => run.net_profit_per_hour)
    .filter((value): value is number => value != null);
  if (rates.length === 0) return { verdict: null, note: null };

  const latestRate = rates[rates.length - 1];
  const firstRate = rates[0];
  const sliding = rates.length >= 3 && latestRate < firstRate * 0.55;
  const weighted = weightedNetPerHour(runs);

  if (latestRate < 30 || (sliding && latestRate < 40)) {
    return {
      verdict: latestRate < 28 ? "drop" : "repeat_with_changes",
      note: sliding
        ? `Net/hr slid from $${firstRate.toFixed(0)} to $${latestRate.toFixed(0)}.`
        : `Latest run made $${latestRate.toFixed(0)}/hr.`,
    };
  }
  if (sliding || (weighted != null && weighted < 50 && latestRate < 55)) {
    return {
      verdict: "repeat_with_changes",
      note: sliding
        ? `Net/hr slid from $${firstRate.toFixed(0)} to $${latestRate.toFixed(0)}.`
        : `Weighted net/hr is $${weighted?.toFixed(0)}.`,
    };
  }
  return {
    verdict: "repeat",
    note: `Latest run made $${latestRate.toFixed(0)}/hr.`,
  };
}

export function summarizeSpots(results: EventResult[]): SpotSummary[] {
  const groups = new Map<string, EventResult[]>();
  for (const result of results) {
    const list = groups.get(result.spot_key) ?? [];
    list.push(result);
    groups.set(result.spot_key, list);
  }

  return [...groups.entries()].map(([spotKey, unsorted]) => {
    const runs = [...unsorted].sort((a, b) => a.event_date.localeCompare(b.event_date));
    const latest = runs[runs.length - 1];
    const derived = deriveSpotVerdict(runs);
    const sales = runs
      .map((run) => run.net_sales)
      .filter((value): value is number => value != null);
    const boothFees = runs.reduce((sum, run) => sum + (run.booth_fee ?? 0), 0);
    const netSales = sales.reduce((sum, value) => sum + value, 0);
    const foodCostStatus = combinedStatus(runs, (run) => run.food_cost_status);
    const boothFeeStatus = combinedStatus(runs, (run) => run.booth_fee_status);

    return {
      spotKey,
      spotName: latest.spot_name,
      eventType: latest.event_type,
      verdict: derived.verdict,
      verdictNote: derived.note,
      runCount: runs.length,
      weightedNetPerHour: weightedNetPerHour(runs),
      latestNetPerHour: latest.net_profit_per_hour,
      latestDate: latest.event_date,
      totalNetProfit: runs.reduce((sum, run) => sum + (run.net_profit ?? 0), 0),
      avgSales: sales.length ? netSales / sales.length : null,
      boothFeePct: netSales > 0 ? (boothFees / netSales) * 100 : null,
      boothFeeStatus,
      foodCostStatus,
      profitStatus:
        foodCostStatus === "estimate" || boothFeeStatus === "estimate"
          ? "estimate"
          : foodCostStatus ?? boothFeeStatus,
      trend: runs.map((run) => ({
        date: run.event_date,
        netPerHour: run.net_profit_per_hour,
        netSales: run.net_sales,
      })),
      runs,
    };
  });
}

export function overallBenchmarks(results: EventResult[]): Benchmarks {
  const withRate = results.filter((run) => run.net_profit_per_hour != null);
  const nonFestival = withRate.filter((run) => run.event_type !== "festival");
  const avg = (runs: EventResult[], pick: (run: EventResult) => number | null) => {
    const values = runs.map(pick).filter((value): value is number => value != null);
    if (values.length === 0) return null;
    return values.reduce((sum, value) => sum + value, 0) / values.length;
  };

  return {
    allNetPerHour: weightedNetPerHour(withRate),
    nonFestivalNetPerHour: weightedNetPerHour(nonFestival),
    allAvgSales: avg(results, (run) => run.net_sales),
    nonFestivalAvgSales: avg(
      results.filter((run) => run.event_type !== "festival"),
      (run) => run.net_sales,
    ),
    allCount: results.length,
    nonFestivalCount: results.filter((run) => run.event_type !== "festival").length,
  };
}

export function aggregateMenuMix(runs: EventResult[]): { name: string; units: number }[] {
  const totals = new Map<string, number>();
  for (const run of runs) {
    for (const [name, units] of Object.entries(run.units_sold)) {
      totals.set(name, (totals.get(name) ?? 0) + units);
    }
  }
  return [...totals.entries()]
    .map(([name, units]) => ({ name, units }))
    .sort((a, b) => b.units - a.units);
}

export function formatHourly(value: number | null | undefined): string {
  if (value == null) return "—";
  return `$${value.toFixed(0)}/hr`;
}

export function formatPct(value: number | null | undefined): string {
  if (value == null) return "—";
  return `${value.toFixed(1)}%`;
}

export function todayKey(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
