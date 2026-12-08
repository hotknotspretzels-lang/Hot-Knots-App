import Link from "next/link";
import {
  EVENT_METRICS,
  eventTypeLabel,
  formatDay,
  formatMetric,
  type EventComparison,
} from "@/lib/analytics";
import { BarStat } from "@/components/charts";
import { KpiGrid } from "@/components/kpi-grid";
import { BackLink, PageHeader } from "@/components/page-header";
import { AnalyticsSection, LabelPill, ResultLink, VerdictPill } from "../../ui";
import type { PriceLabel } from "@/lib/types";

function fieldLabel(value: string | undefined): PriceLabel | null {
  if (value === "CONFIRMED" || value === "ESTIMATE") return value;
  return null;
}

function leftoverCopy(brought: number | null, sold: number | null): string | null {
  if (brought == null || sold == null) return null;
  const leftover = brought - sold;
  if (leftover > 0) return `${leftover.toLocaleString("en-US")} knots not sold`;
  if (leftover < 0) {
    return `${Math.abs(leftover).toLocaleString("en-US")} more knots sold than brought`;
  }
  return "Every knot brought was sold";
}

export function EventDetailView({ comparison }: { comparison: EventComparison }) {
  const { current, otherDays, pastRuns, pastAverage, allAverage, otherCount } = comparison;
  const units = current.units_json;
  const labels = Object.entries(current.labels);
  const leftover = leftoverCopy(current.knots_brought, current.knots_sold);
  const comparisonBars = [
    { label: "This day", value: current.net_profit_per_hour },
    { label: "Past runs", value: pastAverage.net_profit_per_hour },
    { label: "Avg event", value: allAverage.net_profit_per_hour },
  ].filter((bar): bar is { label: string; value: number } => bar.value != null);
  const hasComparison = otherCount > 0;

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        eyebrow={<BackLink href="/analytics">Events</BackLink>}
        title={current.event_name}
        description={[
          formatDay(current.day_date),
          eventTypeLabel(current.event_type),
          current.event_location,
        ]
          .filter(Boolean)
          .join(" · ")}
        actions={
          current.verdict ? <VerdictPill verdict={current.verdict} /> : undefined
        }
      />

      <KpiGrid
        items={[
          { label: "Net / hour", value: formatMetric("money", current.net_profit_per_hour) },
          { label: "Net profit", value: formatMetric("money", current.net_profit) },
          { label: "Gross", value: formatMetric("money", current.gross) },
          { label: "Food cost", value: formatMetric("percent", current.food_cost_pct) },
        ]}
      />

      <p className="text-sm">
        <Link href={`/events/${current.event_id}`} className="font-semibold text-primary hover:underline">
          Open the event record
        </Link>
      </p>

      {current.verdict_note ? (
        <p className="rounded-2xl bg-card px-4 py-3 text-sm leading-relaxed shadow-card ring-1 ring-foreground/[0.06]">
          {current.verdict_note}
        </p>
      ) : (
        <p className="text-sm text-muted-foreground">No verdict note.</p>
      )}

      <AnalyticsSection title="This day against the rest">
        {hasComparison ? null : (
          <p className="text-sm text-muted-foreground">
            This is the only saved result, so there is no past run or average event yet.
          </p>
        )}
        {comparisonBars.length > 1 ? (
          <BarStat
            title="Net profit per hour"
            data={comparisonBars}
            format="currency"
            tooltipLabel="Net / hour"
          />
        ) : null}
        <ul className="flex flex-col gap-2">
          {EVENT_METRICS.map((metric) => {
            const badge = fieldLabel(current.labels[metric.key]);
            return (
              <li
                key={metric.key}
                className="rounded-2xl bg-card px-4 py-3 shadow-card ring-1 ring-foreground/[0.06]"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
                    {metric.label}
                  </p>
                  {badge ? <LabelPill label={badge} /> : null}
                </div>
                <dl className="mt-2 grid grid-cols-3 gap-2">
                  <div>
                    <dt className="text-[11px] text-muted-foreground">This day</dt>
                    <dd className="text-sm font-semibold tabular-nums leading-tight">
                      {formatMetric(metric.kind, current[metric.key])}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-muted-foreground">
                      Past runs{pastRuns.length ? ` (${pastRuns.length})` : ""}
                    </dt>
                    <dd className="text-sm font-semibold tabular-nums leading-tight">
                      {formatMetric(metric.kind, pastAverage[metric.key])}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-muted-foreground">Avg event</dt>
                    <dd className="text-sm font-semibold tabular-nums leading-tight">
                      {formatMetric(metric.kind, allAverage[metric.key])}
                    </dd>
                  </div>
                </dl>
              </li>
            );
          })}
        </ul>
        {leftover ? <p className="text-sm text-muted-foreground">{leftover}</p> : null}
      </AnalyticsSection>

      <AnalyticsSection title="Units by item">
        {units.length === 0 ? (
          <p className="text-sm text-muted-foreground">No unit counts for this day.</p>
        ) : (
          <>
            <BarStat
              title="Units sold"
              data={units.map((unit) => ({ label: unit.item, value: unit.units }))}
              format="number"
              tooltipLabel="Units"
            />
            <ul className="flex flex-col gap-1 text-sm">
              {units.map((unit) => (
                <li key={unit.item} className="flex items-baseline justify-between gap-3">
                  <span className="min-w-0 truncate">{unit.item}</span>
                  <span className="shrink-0 font-semibold tabular-nums">
                    {unit.units.toLocaleString("en-US")}
                    {unit.revenue != null ? ` · ${formatMetric("money", unit.revenue)}` : ""}
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
      </AnalyticsSection>

      <AnalyticsSection title="Field labels">
        {labels.length === 0 ? (
          <p className="text-sm text-muted-foreground">No field labels on this day.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {labels.map(([key, value]) => {
              const badge = fieldLabel(value);
              return (
                <li key={key} className="flex items-center justify-between gap-3 text-sm">
                  <span className="capitalize">{key.replace(/_/g, " ")}</span>
                  {badge ? <LabelPill label={badge} /> : <span>{value}</span>}
                </li>
              );
            })}
          </ul>
        )}
      </AnalyticsSection>

      {otherDays.length > 0 ? (
        <AnalyticsSection title="Other days of this event">
          <div className="overflow-hidden rounded-2xl bg-card shadow-card ring-1 ring-foreground/[0.06]">
            {otherDays.map((day) => (
              <ResultLink
                key={day.id}
                href={`/analytics/events/${day.id}`}
                kicker={formatDay(day.day_date)}
                title={`${formatMetric("money", day.net_profit_per_hour)}/hr`}
                meta={`${formatMetric("money", day.net_profit)} net profit`}
                verdict={day.verdict}
              />
            ))}
          </div>
        </AnalyticsSection>
      ) : null}

      <AnalyticsSection title="Past runs">
        {pastRuns.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No earlier booking with this event name.
          </p>
        ) : (
          <div className="overflow-hidden rounded-2xl bg-card shadow-card ring-1 ring-foreground/[0.06]">
            {pastRuns.map((run) => (
              <ResultLink
                key={run.id}
                href={`/analytics/events/${run.id}`}
                kicker={formatDay(run.day_date)}
                title={run.event_name}
                meta={`${formatMetric("money", run.net_profit_per_hour)}/hr`}
                verdict={run.verdict}
              />
            ))}
          </div>
        )}
      </AnalyticsSection>
    </div>
  );
}
