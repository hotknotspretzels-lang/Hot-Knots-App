import { BarStat } from "@/components/charts";
import { formatMoney, KpiGrid } from "@/components/kpi-grid";
import { PageHeader } from "@/components/page-header";
import {
  formatMetric,
  formatUnitCost,
  MENU_QUADRANTS,
  MENU_QUADRANT_HINTS,
  type MenuQuadrant,
} from "@/lib/analytics";
import type { ItemAnalytics } from "../data";
import { AnalyticsNotice, AnalyticsSection, LabelPill, MIGRATION_NOTICE } from "../ui";

export function ItemsAnalyticsView({ analytics }: { analytics: ItemAnalytics }) {
  const { points, popularityMedian, marginMedian, unitsMissing } = analytics;
  const counts = Object.fromEntries(
    MENU_QUADRANTS.map((quadrant) => [
      quadrant,
      points.filter((point) => point.quadrant === quadrant).length,
    ]),
  ) as Record<MenuQuadrant, number>;
  const tiedPopularity = points.length > 0 && points.every((point) => point.units === 0);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Analytics"
        description="Which items pull their weight, and what one order costs to make."
      />

      {analytics.status === "missing" ? (
        <AnalyticsNotice title="Analytics isn't in the database yet" body={MIGRATION_NOTICE} />
      ) : analytics.status === "error" ? (
        <AnalyticsNotice
          title="Item costs couldn't load"
          body={analytics.message ?? "Try again in a minute."}
        />
      ) : points.length === 0 ? (
        <AnalyticsNotice
          title="No menu item costs yet"
          body="When a cost per order is saved, this page splits the menu by popularity and margin and shows what goes into each order."
        />
      ) : (
        <>
          <KpiGrid
            items={MENU_QUADRANTS.map((quadrant) => ({
              label: quadrant === "Plowhorse" ? "Plowhorses" : `${quadrant}s`,
              value: String(counts[quadrant]),
              hint: MENU_QUADRANT_HINTS[quadrant],
            }))}
          />
          <p className="text-sm leading-relaxed text-muted-foreground">
            Popularity is units sold on saved event days. Margin is price minus cost per order.
            The split is the median: {popularityMedian.toLocaleString("en-US")} sold and{" "}
            {formatMoney(marginMedian)} margin. At or above the line counts as high.
            {tiedPopularity
              ? " No unit sales are saved yet, so every item is tied on popularity."
              : ""}
            {unitsMissing ? " Event results are not in the database yet, so popularity is empty." : ""}
          </p>

          {points.some((point) => point.units > 0) ? (
            <BarStat
              title="Units sold"
              data={points.map((point) => ({ label: point.item, value: point.units }))}
              format="number"
              tooltipLabel="Units"
            />
          ) : null}
          <BarStat
            title="Cost per order"
            data={points.map((point) => ({ label: point.item, value: point.costPerOrder }))}
            format="currency"
            tooltipLabel="Cost"
          />

          {MENU_QUADRANTS.map((quadrant) => {
            const group = points.filter((point) => point.quadrant === quadrant);
            if (!group.length) return null;
            return (
              <AnalyticsSection key={quadrant} title={`${quadrant}s`}>
                <ul className="flex flex-col gap-3">
                  {group.map((point) => {
                    const componentTotal = point.components.reduce((sum, component) => sum + component.cost, 0);
                    return (
                      <li
                        key={`${point.menuItemId ?? point.item}`}
                        className="rounded-2xl bg-card px-4 py-4 shadow-card ring-1 ring-foreground/[0.06]"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <h3 className="text-base font-semibold tracking-tight">{point.item}</h3>
                          <LabelPill label={point.label} />
                        </div>
                        <p className="mt-2 text-sm leading-relaxed tabular-nums">
                          {formatMoney(point.price)} price · {formatUnitCost(point.costPerOrder)} cost ·{" "}
                          {formatMetric("percent", point.foodCostPct)} food cost
                        </p>
                        <p className="mt-1 text-sm font-semibold tabular-nums">
                          {formatMoney(point.margin)} margin · {point.units.toLocaleString("en-US")} sold
                        </p>
                        {point.recipeCost != null ? (
                          <p className="mt-1 text-xs text-muted-foreground">
                            Recipe file {formatMoney(point.recipeCost)} from current inventory costs
                          </p>
                        ) : null}
                        {point.components.length === 0 ? (
                          <p className="mt-3 text-sm text-muted-foreground">No component breakdown saved.</p>
                        ) : (
                          <ul className="mt-3 flex flex-col gap-2">
                            {point.components.map((component, index) => {
                              const width =
                                componentTotal > 0
                                  ? Math.min(100, Math.max(0, (component.cost / componentTotal) * 100))
                                  : 0;
                              return (
                                <li key={`${component.name}-${index}`}>
                                  <div className="flex items-baseline justify-between gap-3 text-xs">
                                    <span className="min-w-0 truncate">
                                      {component.name}
                                      {component.quantity != null
                                        ? ` · ${component.quantity}${component.unit ? ` ${component.unit}` : ""}`
                                        : ""}
                                    </span>
                                    <span className="shrink-0 font-semibold tabular-nums">
                                      {formatMoney(component.cost)}
                                    </span>
                                  </div>
                                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                                    <div className="h-full rounded-full bg-primary" style={{ width: `${width}%` }} />
                                  </div>
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </AnalyticsSection>
            );
          })}
        </>
      )}
    </div>
  );
}
