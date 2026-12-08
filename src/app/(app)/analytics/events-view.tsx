import Link from "next/link";
import { bucketSales } from "@/lib/sales-trends";
import { eventTypeLabel, formatDay, formatMetric, mean, type AnalyticsEventResult } from "@/lib/analytics";
import { BarStat } from "@/components/charts";
import { KpiGrid } from "@/components/kpi-grid";
import { PageHeader } from "@/components/page-header";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AnalyticsNotice, MIGRATION_NOTICE, ResultLink, VerdictPill } from "./ui";

export function EventsAnalyticsView({
  status,
  message,
  results,
}: {
  status: "ok" | "missing" | "error";
  message: string | null;
  results: AnalyticsEventResult[];
}) {
  const best = results.find((result) => result.net_profit_per_hour != null) ?? null;
  const averagePerHour = mean(results.map((result) => result.net_profit_per_hour));
  const profitBuckets = bucketSales(
    results.flatMap((result) =>
      result.net_profit == null
        ? []
        : [{ transaction_time: `${result.day_date}T12:00:00`, total: result.net_profit }],
    ),
    "monthly",
  );

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Analytics"
        description="Event days ranked by net profit per hour, with a verdict for next time."
      />

      {status === "missing" ? (
        <AnalyticsNotice title="Analytics isn't in the database yet" body={MIGRATION_NOTICE} />
      ) : status === "error" ? (
        <AnalyticsNotice
          title="Analytics couldn't load"
          body={message ?? "Try again in a minute."}
        />
      ) : results.length === 0 ? (
        <AnalyticsNotice
          title="No event results yet"
          body="When a market or festival is written up, it will rank here by net profit per hour."
        />
      ) : (
        <>
          <KpiGrid
            items={[
              {
                label: "Best / hour",
                value: formatMetric("money", best?.net_profit_per_hour ?? null),
                hint: best ? best.event_name : undefined,
              },
              { label: "Average / hour", value: formatMetric("money", averagePerHour) },
              { label: "Event days", value: String(results.length) },
            ]}
          />

          <div className="overflow-hidden rounded-2xl bg-card shadow-card ring-1 ring-foreground/[0.06] md:hidden">
            {results.map((result, index) => (
              <ResultLink
                key={result.id}
                href={`/analytics/events/${result.id}`}
                kicker={`${formatDay(result.day_date)} · #${index + 1}`}
                title={result.event_name}
                meta={[
                  result.net_profit_per_hour == null
                    ? null
                    : `${formatMetric("money", result.net_profit_per_hour)}/hr`,
                  result.orders != null ? `${result.orders} orders` : null,
                  eventTypeLabel(result.event_type),
                ]
                  .filter(Boolean)
                  .join(" · ")}
                verdict={result.verdict}
              />
            ))}
          </div>

          <div className="hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>#</TableHead>
                  <TableHead>Day</TableHead>
                  <TableHead>Event</TableHead>
                  <TableHead>Net / hour</TableHead>
                  <TableHead>Net profit</TableHead>
                  <TableHead>Orders</TableHead>
                  <TableHead>Verdict</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {results.map((result, index) => (
                  <TableRow key={result.id}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>{formatDay(result.day_date)}</TableCell>
                    <TableCell className="font-medium">
                      <Link href={`/analytics/events/${result.id}`} className="hover:underline">
                        {result.event_name}
                      </Link>
                    </TableCell>
                    <TableCell className="tabular-nums">
                      {formatMetric("money", result.net_profit_per_hour)}
                    </TableCell>
                    <TableCell className="tabular-nums">
                      {formatMetric("money", result.net_profit)}
                    </TableCell>
                    <TableCell className="tabular-nums">
                      {formatMetric("number", result.orders)}
                    </TableCell>
                    <TableCell>
                      {result.verdict ? <VerdictPill verdict={result.verdict} /> : "—"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {profitBuckets.length > 0 ? (
            <BarStat
              title="Net profit by month"
              data={profitBuckets}
              format="currency"
              tooltipLabel="Net profit"
            />
          ) : null}
        </>
      )}
    </div>
  );
}
