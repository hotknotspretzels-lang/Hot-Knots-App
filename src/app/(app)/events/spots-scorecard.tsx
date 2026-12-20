import Link from "next/link";
import { formatMoney } from "@/components/kpi-grid";
import { SectionLabel } from "@/components/section-label";
import { EVENT_RESULT_TYPE_LABELS } from "@/lib/types";
import {
  formatHourly,
  formatPct,
  type SpotSummary,
} from "@/lib/event-results";
import { FigureStatusBadge, VerdictBadge } from "./verdict-badge";
import { Sparkline } from "./sparkline";
import { SpotsFilters } from "./spots-filters";
import { NotMigratedState } from "./not-migrated-state";

const VERDICT_RANK: Record<string, number> = {
  drop: 0,
  repeat_with_changes: 1,
  repeat: 2,
};

export function SpotsScorecard({
  spots,
  migrated,
  basePath,
  sort = "net_hr",
  verdict = "all",
  type = "all",
}: {
  spots: SpotSummary[];
  migrated: boolean;
  basePath: string;
  sort?: string;
  verdict?: string;
  type?: string;
}) {
  if (!migrated) return <NotMigratedState view="The spots scorecard" />;

  const filtered = spots
    .filter((spot) => (verdict === "all" ? true : spot.verdict === verdict))
    .filter((spot) => (type === "all" ? true : spot.eventType === type))
    .sort((a, b) => {
      if (sort === "verdict") {
        return (VERDICT_RANK[a.verdict ?? ""] ?? 9) - (VERDICT_RANK[b.verdict ?? ""] ?? 9);
      }
      if (sort === "type") {
        return a.eventType.localeCompare(b.eventType) || a.spotName.localeCompare(b.spotName);
      }
      return (b.weightedNetPerHour ?? -1) - (a.weightedNetPerHour ?? -1);
    });

  return (
    <div className="flex flex-col gap-4">
      <SpotsFilters basePath={basePath} />
      {filtered.length === 0 ? (
        <p className="rounded-2xl bg-card px-4 py-8 text-center text-sm text-muted-foreground shadow-card ring-1 ring-foreground/[0.06]">
          No completed spots match these filters yet.
        </p>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {filtered.map((spot) => (
            <Link
              key={spot.spotKey}
              href={`${basePath}/spots/${spot.spotKey}`}
              className="rounded-2xl bg-card p-4 shadow-card ring-1 ring-foreground/[0.06] transition-colors active:bg-muted/60"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-base font-bold tracking-tight">{spot.spotName}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {EVENT_RESULT_TYPE_LABELS[spot.eventType]} · {spot.runCount}{" "}
                    {spot.runCount === 1 ? "run" : "runs"}
                  </p>
                </div>
                <VerdictBadge verdict={spot.verdict} />
              </div>
              {spot.verdictNote ? (
                <p className="mt-2 text-sm leading-snug text-muted-foreground">
                  {spot.verdictNote}
                </p>
              ) : null}
              <div className="mt-3 flex items-end justify-between gap-3">
                <div>
                  <SectionLabel>Weighted net / hr</SectionLabel>
                  <p className="mt-1 text-2xl font-bold tabular-nums">
                    {formatHourly(spot.weightedNetPerHour)}
                  </p>
                </div>
                <Sparkline
                  values={spot.trend.map((point) => point.netPerHour)}
                  className="h-9 w-28"
                />
              </div>
              <p className="mt-2 text-xs font-semibold tabular-nums text-muted-foreground">
                {spot.trend
                  .map((point) =>
                    point.netPerHour == null ? "—" : `$${point.netPerHour.toFixed(0)}`,
                  )
                  .join(" → ")}
                /hr
              </p>
              <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
                <div>
                  <SectionLabel>Latest</SectionLabel>
                  <p className="mt-1 font-semibold tabular-nums">
                    {formatHourly(spot.latestNetPerHour)}
                  </p>
                </div>
                <div>
                  <SectionLabel>Total net profit</SectionLabel>
                  <p className="mt-1 flex items-center gap-1.5 font-semibold tabular-nums">
                    {formatMoney(spot.totalNetProfit)}
                    <FigureStatusBadge status={spot.profitStatus} />
                  </p>
                </div>
                <div>
                  <SectionLabel>Avg sales</SectionLabel>
                  <p className="mt-1 font-semibold tabular-nums">
                    {spot.avgSales == null ? "—" : formatMoney(spot.avgSales)}
                  </p>
                </div>
                <div>
                  <SectionLabel>Booth fee</SectionLabel>
                  <p className="mt-1 flex items-center gap-1.5 font-semibold tabular-nums">
                    {formatPct(spot.boothFeePct)}
                    <FigureStatusBadge status={spot.boothFeeStatus} />
                  </p>
                </div>
              </dl>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
