import { createClient } from "@/lib/supabase/server";
import { computeRecipeCost, resolveIngredientCosts } from "@/lib/costing";
import {
  buildMenuMatrix,
  latestMenuItemCosts,
  normalizeEventResult,
  normalizeMenuItemCost,
  parseUnits,
  rankEventResults,
  relationMissing,
  sumUnits,
  toNumber,
  type AnalyticsEventResult,
  type MenuMatrixPoint,
} from "@/lib/analytics";
import type {
  InventoryItem,
  InventoryItemComponent,
  MonthlySummary,
  PriceAlert,
  PriceBookCategory,
  PriceBookEntry,
  PriceLabel,
  RecipeComponent,
} from "@/lib/types";

export interface LoadResult<T> {
  status: "ok" | "missing" | "error";
  rows: T[];
  message: string | null;
}

function fail<T>(error: { code?: string; message?: string }): LoadResult<T> {
  if (relationMissing(error)) return { status: "missing", rows: [], message: null };
  return {
    status: "error",
    rows: [],
    message: error.message ?? "Analytics could not be loaded.",
  };
}

export async function loadEventResults(): Promise<LoadResult<AnalyticsEventResult>> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("event_results")
    .select("*, events(name, event_type, location, event_date)")
    .order("day_date", { ascending: false });
  if (error) return fail(error);
  const rows = (Array.isArray(data) ? data : [])
    .map((row) => normalizeEventResult(row))
    .filter((row): row is AnalyticsEventResult => row != null);
  return { status: "ok", rows: rankEventResults(rows), message: null };
}

export interface ItemAnalytics {
  status: "ok" | "missing" | "error";
  message: string | null;
  points: Array<MenuMatrixPoint & { recipeCost: number | null }>;
  popularityMedian: number;
  marginMedian: number;
  unitsMissing: boolean;
}

export async function loadItemAnalytics(): Promise<ItemAnalytics> {
  const supabase = await createClient();
  const [costsResult, unitsResult, ingredientsResult, componentsResult, recipesResult] =
    await Promise.all([
      supabase.from("menu_item_costs").select("*").order("computed_at", { ascending: false }),
      supabase.from("event_results").select("units_json"),
      supabase.from("inventory_items").select("*"),
      supabase.from("inventory_item_components").select("*"),
      supabase.from("recipe_components").select("*"),
    ]);

  if (costsResult.error) {
    const failed = fail<MenuMatrixPoint>(costsResult.error);
    return {
      status: failed.status,
      message: failed.message,
      points: [],
      popularityMedian: 0,
      marginMedian: 0,
      unitsMissing: relationMissing(unitsResult.error),
    };
  }

  const costs = (Array.isArray(costsResult.data) ? costsResult.data : [])
    .map((row) => normalizeMenuItemCost(row))
    .filter((row): row is NonNullable<typeof row> => row != null);
  const units = sumUnits(
    (Array.isArray(unitsResult.data) ? unitsResult.data : []).flatMap((row) => {
      if (!row || typeof row !== "object") return [];
      return parseUnits((row as { units_json?: unknown }).units_json);
    }),
  );

  const recipeCosts = new Map<string, number>();
  if (!ingredientsResult.error && !componentsResult.error && !recipesResult.error) {
    const ingredients = (ingredientsResult.data ?? []) as InventoryItem[];
    const components = (componentsResult.data ?? []) as InventoryItemComponent[];
    const recipes = (recipesResult.data ?? []) as RecipeComponent[];
    const costMap = resolveIngredientCosts(ingredients, components);
    const byMenuItem = new Map<string, RecipeComponent[]>();
    for (const recipe of recipes) {
      const list = byMenuItem.get(recipe.menu_item_id) ?? [];
      list.push(recipe);
      byMenuItem.set(recipe.menu_item_id, list);
    }
    for (const [menuItemId, lines] of byMenuItem) {
      if (lines.length) recipeCosts.set(menuItemId, computeRecipeCost(lines, costMap));
    }
  }

  const matrix = buildMenuMatrix(latestMenuItemCosts(costs), units);
  return {
    status: "ok",
    message: null,
    popularityMedian: matrix.popularityMedian,
    marginMedian: matrix.marginMedian,
    unitsMissing: relationMissing(unitsResult.error),
    points: matrix.points.map((point) => ({
      ...point,
      recipeCost: point.menuItemId ? (recipeCosts.get(point.menuItemId) ?? null) : null,
    })),
  };
}

function text(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

const CATEGORIES = new Set(["ingredient", "topping", "dip", "packaging"]);
const LABELS = new Set(["CONFIRMED", "ESTIMATE"]);

function normalizePriceBook(value: unknown): PriceBookEntry | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Record<string, unknown>;
  const id = text(row.id);
  const itemName = text(row.item_name);
  const category = text(row.category);
  const label = text(row.label);
  const packSize = toNumber(row.pack_size);
  const packPrice = toNumber(row.pack_price);
  const unitCost = toNumber(row.unit_cost);
  const priceDate = text(row.price_date);
  const packUnit = text(row.pack_unit);
  const unit = text(row.unit);
  if (
    !id ||
    !itemName ||
    !category ||
    !CATEGORIES.has(category) ||
    !label ||
    !LABELS.has(label) ||
    packSize == null ||
    packPrice == null ||
    unitCost == null ||
    !priceDate ||
    !packUnit ||
    !unit
  ) {
    return null;
  }
  return {
    id,
    supplier: text(row.supplier),
    item_number: text(row.item_number),
    item_name: itemName,
    category: category as PriceBookCategory,
    pack_size: packSize,
    pack_unit: packUnit,
    pack_price: packPrice,
    unit_cost: unitCost,
    unit,
    price_date: priceDate.slice(0, 10),
    source: text(row.source),
    label: label as PriceLabel,
    created_at: text(row.created_at) ?? "",
  };
}

function normalizePriceAlert(value: unknown): PriceAlert | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Record<string, unknown>;
  const id = text(row.id);
  const item = text(row.item);
  if (!id || !item) return null;
  return {
    id,
    price_book_id: text(row.price_book_id),
    item,
    old_price: toNumber(row.old_price),
    new_price: toNumber(row.new_price),
    pct_change: toNumber(row.pct_change),
    cost_per_knot_impact: toNumber(row.cost_per_knot_impact),
    detected_at: text(row.detected_at) ?? "",
  };
}

export interface CostAnalytics {
  book: LoadResult<PriceBookEntry>;
  alerts: LoadResult<PriceAlert>;
}

export async function loadCostAnalytics(): Promise<CostAnalytics> {
  const supabase = await createClient();
  const [bookResult, alertResult] = await Promise.all([
    supabase
      .from("price_book")
      .select("*")
      .order("price_date", { ascending: false })
      .order("item_name", { ascending: true }),
    supabase.from("price_alerts").select("*").order("detected_at", { ascending: false }),
  ]);

  const book: LoadResult<PriceBookEntry> = bookResult.error
    ? fail(bookResult.error)
    : {
        status: "ok",
        message: null,
        rows: (Array.isArray(bookResult.data) ? bookResult.data : [])
          .map((row) => normalizePriceBook(row))
          .filter((row): row is PriceBookEntry => row != null),
      };
  const alerts: LoadResult<PriceAlert> = alertResult.error
    ? fail(alertResult.error)
    : {
        status: "ok",
        message: null,
        rows: (Array.isArray(alertResult.data) ? alertResult.data : [])
          .map((row) => normalizePriceAlert(row))
          .filter((row): row is PriceAlert => row != null),
      };
  return { book, alerts };
}

function normalizeMonthly(value: unknown): MonthlySummary | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Record<string, unknown>;
  const id = text(row.id);
  const month = text(row.month);
  if (!id || !month) return null;
  return {
    id,
    month: month.slice(0, 10),
    revenue: toNumber(row.revenue),
    net: toNumber(row.net),
    food_cost_pct: toNumber(row.food_cost_pct),
    rankings: row.rankings ?? [],
    menu_matrix: row.menu_matrix ?? [],
    actions: row.actions ?? [],
    created_at: text(row.created_at) ?? "",
  };
}

export async function loadMonthlySummaries(): Promise<LoadResult<MonthlySummary>> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("monthly_summaries")
    .select("*")
    .order("month", { ascending: false });
  if (error) return fail(error);
  const rows = (Array.isArray(data) ? data : [])
    .map((row) => normalizeMonthly(row))
    .filter((row): row is MonthlySummary => row != null);
  return { status: "ok", rows, message: null };
}
