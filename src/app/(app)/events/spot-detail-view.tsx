import Link from "next/link";
import { notFound } from "next/navigation";
import {
  aggregateMenuMix,
  formatHourly,
  overallBenchmarks,
  summarizeSpots,
} from "@/lib/event-results";
import { formatMoney } from "@/components/kpi-grid";
import { BackLink, PageHeader } from "@/components/page-header";
import { LineStat, BarStat } from "@/components/charts";
import { KpiGrid } from "@/components/kpi-grid";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EVENT_RESULT_TYPE_LABELS, type EventResult } from "@/lib/types";
import { FigureStatusBadge, VerdictBadge } from "./verdict-badge";
import { NotMigratedState } from "./not-migrated-state";

function formatDay(value: string) {
  return new Date(`${value}T00:00:00`).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

export function SpotDetailView({
  spotKey,
  results,
  migrated,
  basePath,
}: {
  spotKey: string;
  results: EventResult[];
  migrated: boolean;
  basePath: string;
}) {
  if (!migrated) {
    return (
      <div className="flex flex-col gap-5">
        <PageHeader
          eyebrow={<BackLink href={basePath}>Events</BackLink>}
          title="Spot"
        />
        <NotMigratedState view="Spot history" />
      </div>
    );
  }

  const spots = summarizeSpots(results);
  const spot = spots.find((entry) => entry.spotKey === spotKey);
  if (!spot) notFound();

  const benchmarks = overallBenchmarks(results);
  const mix = aggregateMenuMix(spot.runs);
  const vsNonFestival =
    spot.weightedNetPerHour != null && benchmarks.nonFestivalNetPerHour != null
      ? spot.weightedNetPerHour - benchmarks.nonFestivalNetPerHour
      : null;
  const vsAll =
    spot.weightedNetPerHour != null && benchmarks.allNetPerHour != null
      ? spot.weightedNetPerHour - benchmarks.allNetPerHour
      : null;

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        eyebrow={<BackLink href={`${basePath}?tab=spots`}>Spots</BackLink>}
        title={spot.spotName}
        description={`${EVENT_RESULT_TYPE_LABELS[spot.eventType]} · ${spot.runCount} completed ${
          spot.runCount === 1 ? "run" : "runs"
        }`}
        actions={<VerdictBadge verdict={spot.verdict} />}
      />

      {spot.verdictNote ? (
        <p className="text-sm leading-relaxed text-muted-foreground">{spot.verdictNote}</p>
      ) : null}

      <KpiGrid
        items={[
          { label: "Weighted net / hr", value: formatHourly(spot.weightedNetPerHour) },
          { label: "Latest net / hr", value: formatHourly(spot.latestNetPerHour) },
          { label: "Total net profit", value: formatMoney(spot.totalNetProfit) },
          {
            label: "Avg sales",
            value: spot.avgSales == null ? "—" : formatMoney(spot.avgSales),
          },
        ]}
      />

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl bg-card p-4 shadow-card ring-1 ring-foreground/[0.06]">
          <p className="text-[11px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
            Vs non-festival avg
          </p>
          <p className="mt-2 text-xl font-bold tabular-nums">
            {benchmarks.nonFestivalNetPerHour == null
              ? "—"
              : formatHourly(benchmarks.nonFestivalNetPerHour)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {vsNonFestival == null
              ? "Not enough runs to compare."
              : `${vsNonFestival >= 0 ? "+" : ""}${vsNonFestival.toFixed(0)} /hr vs other non-festival spots`}
          </p>
        </div>
        <div className="rounded-2xl bg-card p-4 shadow-card ring-1 ring-foreground/[0.06]">
          <p className="text-[11px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
            Vs all-event avg
          </p>
          <p className="mt-2 text-xl font-bold tabular-nums">
            {benchmarks.allNetPerHour == null ? "—" : formatHourly(benchmarks.allNetPerHour)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {vsAll == null
              ? "Not enough runs to compare."
              : `${vsAll >= 0 ? "+" : ""}${vsAll.toFixed(0)} /hr vs every logged run`}
          </p>
        </div>
      </div>

      <LineStat
        title="Net profit / hr and net sales"
        data={spot.runs.map((run) => ({
          label: formatDay(run.event_date),
          netPerHour: run.net_profit_per_hour,
          netSales: run.net_sales,
        }))}
        lines={[
          { key: "netPerHour", label: "Net / hr" },
          { key: "netSales", label: "Net sales", color: "var(--chart-2)" },
        ]}
      />

      <div className="overflow-hidden rounded-2xl bg-card shadow-card ring-1 ring-foreground/[0.06] md:hidden">
        {[...spot.runs].reverse().map((run) => (
          <Link
            key={run.id}
            href={`${basePath}/runs/${run.id}`}
            className="flex items-center justify-between gap-3 border-b border-border/80 px-4 py-3.5 last:border-b-0"
          >
            <span className="min-w-0">
              <span className="block text-[11px] font-bold tracking-[0.12em] text-muted-foreground uppercase">
                {formatDay(run.event_date)}
              </span>
              <span className="block text-[15px] font-semibold">{run.event_name}</span>
              <span className="mt-0.5 block text-xs text-muted-foreground">
                {run.net_sales == null ? "—" : formatMoney(run.net_sales)} ·{" "}
                {formatHourly(run.net_profit_per_hour)}
              </span>
            </span>
            <VerdictBadge verdict={run.verdict} />
          </Link>
        ))}
      </div>

      <div className="hidden overflow-x-auto md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Event</TableHead>
              <TableHead>Sales</TableHead>
              <TableHead>Net / hr</TableHead>
              <TableHead>Verdict</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {[...spot.runs].reverse().map((run) => (
              <TableRow key={run.id}>
                <TableCell>
                  <Link href={`${basePath}/runs/${run.id}`}>{formatDay(run.event_date)}</Link>
                </TableCell>
                <TableCell className="font-medium">
                  <Link href={`${basePath}/runs/${run.id}`}>{run.event_name}</Link>
                </TableCell>
                <TableCell className="tabular-nums">
                  {run.net_sales == null ? "—" : formatMoney(run.net_sales)}
                </TableCell>
                <TableCell className="tabular-nums">
                  <span className="inline-flex items-center gap-1.5">
                    {formatHourly(run.net_profit_per_hour)}
                    <FigureStatusBadge
                      status={
                        run.food_cost_status === "estimate" ||
                        run.booth_fee_status === "estimate"
                          ? "estimate"
                          : run.food_cost_status
                      }
                    />
                  </span>
                </TableCell>
                <TableCell className="whitespace-normal">
                  <VerdictBadge verdict={run.verdict} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {mix.length > 0 ? (
        <BarStat
          title="Menu mix"
          data={mix.slice(0, 8).map((item) => ({ label: item.name, value: item.units }))}
          format="number"
          tooltipLabel="Units"
        />
      ) : null}
    </div>
  );
}
