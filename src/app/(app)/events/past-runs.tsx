import { formatMoney } from "@/components/kpi-grid";
import { ListRow } from "@/components/list-row";
import { formatHourly } from "@/lib/event-results";
import type { EventResult } from "@/lib/types";
import { FigureStatusBadge, VerdictBadge } from "./verdict-badge";
import { NotMigratedState } from "./not-migrated-state";
import { PastRunsSort } from "./past-runs-sort";

function formatDay(value: string) {
  return new Date(`${value}T00:00:00`).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function PastRuns({
  results,
  migrated,
  basePath,
  sort = "date",
}: {
  results: EventResult[];
  migrated: boolean;
  basePath: string;
  sort?: string;
}) {
  if (!migrated) return <NotMigratedState view="Past runs" />;

  const rows = [...results].sort((a, b) => {
    if (sort === "net_hr") {
      return (b.net_profit_per_hour ?? -1) - (a.net_profit_per_hour ?? -1);
    }
    return b.event_date.localeCompare(a.event_date);
  });

  return (
    <div className="flex flex-col gap-4">
      <PastRunsSort basePath={basePath} />
      {rows.length === 0 ? (
        <p className="rounded-2xl bg-card px-4 py-8 text-center text-sm text-muted-foreground shadow-card ring-1 ring-foreground/[0.06]">
          No completed runs logged yet.
        </p>
      ) : (
        <div className="overflow-hidden rounded-2xl bg-card shadow-card ring-1 ring-foreground/[0.06]">
          {rows.map((run) => (
            <ListRow
              key={run.id}
              href={`${basePath}/runs/${run.id}`}
              kicker={`${formatDay(run.event_date)} · ${run.spot_name}`}
              title={run.event_name}
              meta={`${formatHourly(run.net_profit_per_hour)} · ${
                run.net_profit == null ? "—" : formatMoney(run.net_profit)
              }`}
              trailing={
                <span className="flex flex-col items-end gap-1">
                  <VerdictBadge verdict={run.verdict} />
                  <FigureStatusBadge
                    status={
                      run.food_cost_status === "estimate" ||
                      run.booth_fee_status === "estimate"
                        ? "estimate"
                        : run.food_cost_status
                    }
                  />
                </span>
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
