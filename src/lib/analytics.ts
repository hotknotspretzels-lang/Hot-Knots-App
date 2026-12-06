import { formatMoney } from "@/components/kpi-grid";
import {
  EVENT_TYPE_LABELS,
  type EventResult,
  type EventResultUnit,
  type EventType,
  type EventVerdict,
  type MenuItemCost,
  type MenuItemCostComponent,
  type PriceLabel,
} from "@/lib/types";

export interface AnalyticsEventResult extends EventResult {
  event_name: string;
  event_type: string;
  event_location: string | null;
  event_date: string | null;
}

export type MenuQuadrant = "Star" | "Plowhorse" | "Puzzle" | "Dog";

export const MENU_QUADRANTS: MenuQuadrant[] = ["Star", "Plowhorse", "Puzzle", "Dog"];

export const MENU_QUADRANT_HINTS: Record<MenuQuadrant, string> = {
  Star: "Popular, high margin",
  Plowhorse: "Popular, thin margin",
  Puzzle: "Slow, high margin",
  Dog: "Slow, thin margin",
};

export interface MenuMatrixPoint {
  item: string;
  menuItemId: string | null;
  units: number;
  margin: number;
  marginPct: number;
  foodCostPct: number;
  price: number;
  costPerOrder: number;
  label: PriceLabel;
  quadrant: MenuQuadrant;
  components: MenuItemCostComponent[];
}

export interface MenuMatrix {
  points: MenuMatrixPoint[];
  popularityMedian: number;
  marginMedian: number;
}

export type MetricKind = "money" | "percent" | "hours" | "number";

export interface EventMetric {
  key: keyof MetricAverages;
  label: string;
  kind: MetricKind;
}

export const EVENT_METRICS: EventMetric[] = [
  { key: "net_profit_per_hour", label: "Net profit / hour", kind: "money" },
  { key: "net_profit", label: "Net profit", kind: "money" },
  { key: "gross", label: "Gross", kind: "money" },
  { key: "net", label: "Net", kind: "money" },
  { key: "orders", label: "Orders", kind: "number" },
  { key: "avg_ticket", label: "Avg ticket", kind: "money" },
  { key: "sales_per_hour", label: "Sales / hour", kind: "money" },
  { key: "hours_on_site", label: "Hours on site", kind: "hours" },
  { key: "tips", label: "Tips", kind: "money" },
  { key: "discounts", label: "Discounts", kind: "money" },
  { key: "refunds", label: "Refunds", kind: "money" },
  { key: "square_fees", label: "Square fees", kind: "money" },
  { key: "booth_fee", label: "Booth fee", kind: "money" },
  { key: "food_cost", label: "Food cost", kind: "money" },
  { key: "food_cost_pct", label: "Food cost %", kind: "percent" },
  { key: "knots_brought", label: "Knots brought", kind: "number" },
  { key: "knots_sold", label: "Knots sold", kind: "number" },
];

export interface MetricAverages {
  net_profit_per_hour: number | null;
  net_profit: number | null;
  gross: number | null;
  net: number | null;
  orders: number | null;
  avg_ticket: number | null;
  sales_per_hour: number | null;
  hours_on_site: number | null;
  tips: number | null;
  discounts: number | null;
  refunds: number | null;
  square_fees: number | null;
  booth_fee: number | null;
  food_cost: number | null;
  food_cost_pct: number | null;
  knots_brought: number | null;
  knots_sold: number | null;
}

export interface EventComparison {
  current: AnalyticsEventResult;
  otherDays: AnalyticsEventResult[];
  pastRuns: AnalyticsEventResult[];
  pastAverage: MetricAverages;
  allAverage: MetricAverages;
  otherCount: number;
}

const VERDICTS: readonly EventVerdict[] = ["REPEAT", "REPEAT WITH CHANGES", "DROP"];
const PRICE_LABELS: readonly PriceLabel[] = ["CONFIRMED", "ESTIMATE"];
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: string): boolean {
  return UUID_PATTERN.test(value);
}

export function isMonthParam(value: string): boolean {
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(value);
}

export function monthParam(month: string): string {
  return month.slice(0, 7);
}

export function relationMissing(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  if (error.code === "PGRST205" || error.code === "42P01") return true;
  const message = (error.message ?? "").toLowerCase();
  return (
    message.includes("schema cache") ||
    message.includes("does not exist") ||
    message.includes("could not find the table")
  );
}

export function toNumber(value: unknown): number | null {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

export function formatMetric(kind: MetricKind, value: number | null): string {
  if (value == null) return "—";
  if (kind === "money") return formatMoney(value);
  if (kind === "percent") return `${value.toFixed(1)}%`;
  if (kind === "hours") return `${value.toFixed(1)} h`;
  return Number.isInteger(value) ? value.toLocaleString("en-US") : value.toFixed(1);
}

export function formatUnitCost(value: number | null): string {
  if (value == null) return "—";
  return value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
  });
}

export function formatSignedPercent(value: number | null): string {
  if (value == null) return "—";
  const sign = value > 0 ? "+" : "";
  return `${sign}${value.toFixed(1)}%`;
}

export function formatDay(value: string): string {
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatMonth(month: string): string {
  const iso = month.length === 7 ? `${month}-01` : month.slice(0, 10);
  const date = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(date.getTime())) return month;
  return date.toLocaleDateString(undefined, { month: "long", year: "numeric" });
}

export function formatTimestamp(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function asJson(value: unknown): unknown {
  if (typeof value !== "string") return value;
  try {
    return JSON.parse(value) as unknown;
  } catch {
    return null;
  }
}

function text(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

export function parseUnits(value: unknown): EventResultUnit[] {
  const json = asJson(value);
  if (!Array.isArray(json)) return [];
  const units: EventResultUnit[] = [];
  for (const entry of json) {
    if (!entry || typeof entry !== "object") continue;
    const row = entry as Record<string, unknown>;
    const item = text(row.item) ?? text(row.name);
    const count = toNumber(row.units ?? row.quantity);
    if (!item || count == null) continue;
    units.push({ item, units: count, revenue: toNumber(row.revenue) });
  }
  return units;
}

export function sumUnits(units: EventResultUnit[]): EventResultUnit[] {
  const map = new Map<string, EventResultUnit>();
  for (const unit of units) {
    const item = unit.item.trim();
    if (!item) continue;
    const key = item.toLowerCase();
    const existing = map.get(key);
    if (!existing) {
      map.set(key, { item, units: unit.units, revenue: unit.revenue ?? null });
      continue;
    }
    existing.units += unit.units;
    if (unit.revenue != null) existing.revenue = (existing.revenue ?? 0) + unit.revenue;
  }
  return [...map.values()].sort((a, b) => b.units - a.units || a.item.localeCompare(b.item));
}

export function parseComponents(value: unknown): MenuItemCostComponent[] {
  const json = asJson(value);
  if (!Array.isArray(json)) return [];
  const components: MenuItemCostComponent[] = [];
  for (const entry of json) {
    if (!entry || typeof entry !== "object") continue;
    const row = entry as Record<string, unknown>;
    const name = text(row.name) ?? text(row.item);
    const cost = toNumber(row.cost ?? row.amount);
    if (!name || cost == null) continue;
    components.push({
      name,
      cost,
      quantity: toNumber(row.quantity),
      unit: text(row.unit),
    });
  }
  return components;
}

function parseLabels(value: unknown): Record<string, string> {
  const json = asJson(value);
  if (!json || typeof json !== "object" || Array.isArray(json)) return {};
  const labels: Record<string, string> = {};
  for (const [key, entry] of Object.entries(json)) {
    const label = text(entry);
    if (label) labels[key] = label;
  }
  return labels;
}

function parseVerdict(value: unknown): EventVerdict | null {
  return typeof value === "string" && VERDICTS.includes(value as EventVerdict)
    ? (value as EventVerdict)
    : null;
}

function parsePriceLabel(value: unknown): PriceLabel {
  return typeof value === "string" && PRICE_LABELS.includes(value as PriceLabel)
    ? (value as PriceLabel)
    : "ESTIMATE";
}

function record(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function embeddedEvent(value: unknown): {
  name: string;
  event_type: string;
  location: string | null;
  event_date: string | null;
} | null {
  const row = record(Array.isArray(value) ? value[0] : value);
  const name = text(row?.name);
  if (!row || !name) return null;
  return {
    name,
    event_type: text(row.event_type) ?? "other",
    location: text(row.location),
    event_date: text(row.event_date),
  };
}

export function normalizeEventResult(value: unknown): AnalyticsEventResult | null {
  const row = record(value);
  const id = text(row?.id);
  const eventId = text(row?.event_id);
  const day = text(row?.day_date);
  if (!row || !id || !eventId || !day) return null;
  const event = embeddedEvent(row.events);
  return {
    id,
    event_id: eventId,
    day_date: day.slice(0, 10),
    hours_on_site: toNumber(row.hours_on_site),
    gross: toNumber(row.gross),
    net: toNumber(row.net),
    orders: toNumber(row.orders),
    avg_ticket: toNumber(row.avg_ticket),
    sales_per_hour: toNumber(row.sales_per_hour),
    tips: toNumber(row.tips),
    discounts: toNumber(row.discounts),
    refunds: toNumber(row.refunds),
    square_fees: toNumber(row.square_fees),
    booth_fee: toNumber(row.booth_fee),
    food_cost: toNumber(row.food_cost),
    food_cost_pct: toNumber(row.food_cost_pct),
    net_profit: toNumber(row.net_profit),
    net_profit_per_hour: toNumber(row.net_profit_per_hour),
    units_json: sumUnits(parseUnits(row.units_json)),
    knots_brought: toNumber(row.knots_brought),
    knots_sold: toNumber(row.knots_sold),
    verdict: parseVerdict(row.verdict),
    verdict_note: text(row.verdict_note),
    labels: parseLabels(row.labels),
    created_at: text(row.created_at) ?? "",
    event_name: event?.name ?? "Event",
    event_type: event?.event_type ?? "other",
    event_location: event?.location ?? null,
    event_date: event?.event_date ?? null,
  };
}

export function rankEventResults<T extends { net_profit_per_hour: number | null; day_date: string }>(
  rows: T[],
): T[] {
  return [...rows].sort((a, b) => {
    const left = a.net_profit_per_hour;
    const right = b.net_profit_per_hour;
    if (left == null && right == null) return b.day_date.localeCompare(a.day_date);
    if (left == null) return 1;
    if (right == null) return -1;
    if (right !== left) return right - left;
    return b.day_date.localeCompare(a.day_date);
  });
}

export function mean(values: Array<number | null | undefined>): number | null {
  const nums = values.filter((value): value is number => typeof value === "number" && Number.isFinite(value));
  if (!nums.length) return null;
  return nums.reduce((sum, value) => sum + value, 0) / nums.length;
}

export function averageMetrics(rows: AnalyticsEventResult[]): MetricAverages {
  const average = (key: keyof MetricAverages) => mean(rows.map((row) => row[key] as number | null));
  return {
    net_profit_per_hour: average("net_profit_per_hour"),
    net_profit: average("net_profit"),
    gross: average("gross"),
    net: average("net"),
    orders: average("orders"),
    avg_ticket: average("avg_ticket"),
    sales_per_hour: average("sales_per_hour"),
    hours_on_site: average("hours_on_site"),
    tips: average("tips"),
    discounts: average("discounts"),
    refunds: average("refunds"),
    square_fees: average("square_fees"),
    booth_fee: average("booth_fee"),
    food_cost: average("food_cost"),
    food_cost_pct: average("food_cost_pct"),
    knots_brought: average("knots_brought"),
    knots_sold: average("knots_sold"),
  };
}

const EMPTY_AVERAGES: MetricAverages = {
  net_profit_per_hour: null,
  net_profit: null,
  gross: null,
  net: null,
  orders: null,
  avg_ticket: null,
  sales_per_hour: null,
  hours_on_site: null,
  tips: null,
  discounts: null,
  refunds: null,
  square_fees: null,
  booth_fee: null,
  food_cost: null,
  food_cost_pct: null,
  knots_brought: null,
  knots_sold: null,
};

export function buildEventComparison(
  currentId: string,
  rows: AnalyticsEventResult[],
): EventComparison | null {
  const current = rows.find((row) => row.id === currentId);
  if (!current) return null;
  const name = current.event_name.trim().toLowerCase();
  const otherDays = rows
    .filter((row) => row.id !== current.id && row.event_id === current.event_id)
    .sort((a, b) => a.day_date.localeCompare(b.day_date));
  const pastRuns = rows
    .filter(
      (row) =>
        row.event_id !== current.event_id && row.event_name.trim().toLowerCase() === name,
    )
    .sort((a, b) => b.day_date.localeCompare(a.day_date));
  const others = rows.filter((row) => row.id !== current.id);
  return {
    current,
    otherDays,
    pastRuns,
    pastAverage: pastRuns.length ? averageMetrics(pastRuns) : EMPTY_AVERAGES,
    allAverage: others.length ? averageMetrics(others) : EMPTY_AVERAGES,
    otherCount: others.length,
  };
}

export function latestMenuItemCosts(rows: MenuItemCost[]): MenuItemCost[] {
  const ordered = [...rows].sort((a, b) => a.computed_at.localeCompare(b.computed_at));
  const byKey = new Map<string, MenuItemCost>();
  for (const row of ordered) {
    const key = row.menu_item_id ?? `name:${row.item.trim().toLowerCase()}`;
    byKey.set(key, row);
  }
  return [...byKey.values()];
}

export function normalizeMenuItemCost(value: unknown): MenuItemCost | null {
  const row = record(value);
  const id = text(row?.id);
  const item = text(row?.item);
  if (!row || !id || !item) return null;
  return {
    id,
    menu_item_id: text(row.menu_item_id),
    item,
    components: parseComponents(row.components),
    cost_per_order: toNumber(row.cost_per_order) ?? 0,
    price: toNumber(row.price) ?? 0,
    food_cost_pct: toNumber(row.food_cost_pct) ?? 0,
    label: parsePriceLabel(row.label),
    computed_at: text(row.computed_at) ?? "",
  };
}

function median(values: number[]): number {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 1) return sorted[mid] ?? 0;
  return ((sorted[mid - 1] ?? 0) + (sorted[mid] ?? 0)) / 2;
}

export function buildMenuMatrix(costs: MenuItemCost[], units: EventResultUnit[]): MenuMatrix {
  const unitsByItem = new Map<string, number>();
  for (const unit of sumUnits(units)) {
    unitsByItem.set(unit.item.toLowerCase(), unit.units);
  }
  const drafts = costs.map((cost) => {
    const sold = unitsByItem.get(cost.item.trim().toLowerCase()) ?? 0;
    const margin = cost.price - cost.cost_per_order;
    const marginPct = cost.price > 0 ? (margin / cost.price) * 100 : 0;
    return { cost, sold, margin, marginPct };
  });
  const popularityMedian = median(drafts.map((draft) => draft.sold));
  const marginMedian = median(drafts.map((draft) => draft.margin));
  const points = drafts
    .map((draft): MenuMatrixPoint => {
      const highPopularity = draft.sold >= popularityMedian;
      const highMargin = draft.margin >= marginMedian;
      const quadrant: MenuQuadrant =
        highPopularity && highMargin
          ? "Star"
          : highPopularity
            ? "Plowhorse"
            : highMargin
              ? "Puzzle"
              : "Dog";
      return {
        item: draft.cost.item,
        menuItemId: draft.cost.menu_item_id,
        units: draft.sold,
        margin: draft.margin,
        marginPct: draft.marginPct,
        foodCostPct: draft.cost.food_cost_pct,
        price: draft.cost.price,
        costPerOrder: draft.cost.cost_per_order,
        label: draft.cost.label,
        quadrant,
        components: draft.cost.components,
      };
    })
    .sort((a, b) => b.units - a.units || b.margin - a.margin || a.item.localeCompare(b.item));
  return { points, popularityMedian, marginMedian };
}

export function labelTitle(key: string): string {
  return key.replace(/_/g, " ");
}

export function eventTypeLabel(value: string): string {
  if (value in EVENT_TYPE_LABELS) return EVENT_TYPE_LABELS[value as EventType];
  return value.replace(/_/g, " ");
}
