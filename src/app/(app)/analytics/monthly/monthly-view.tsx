import { KpiGrid } from "@/components/kpi-grid";
import { ListRow } from "@/components/list-row";
import { PageHeader } from "@/components/page-header";
import { formatMetric, formatMonth, monthParam } from "@/lib/analytics";
import type { MonthlySummary } from "@/lib/types";
import { AnalyticsNotice, MIGRATION_NOTICE } from "../ui";

export function MonthlyListView({
  status,
  message,
  summaries,
}: {
  status: "ok" | "missing" | "error";
  message: string | null;
  summaries: MonthlySummary[];
}) {
  const latest = summaries[0] ?? null;

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Analytics"
        description="How each month closed, and what to do next."
      />
      {status === "missing" ? (
        <AnalyticsNotice title="Analytics isn't in the database yet" body={MIGRATION_NOTICE} />
      ) : status === "error" ? (
        <AnalyticsNotice
          title="Monthly summaries couldn't load"
          body={message ?? "Try again in a minute."}
        />
      ) : summaries.length === 0 ? (
        <AnalyticsNotice
          title="No monthly summaries yet"
          body="When a month is closed out, revenue, food cost, and the calls for next month show up here."
        />
      ) : (
        <>
          <KpiGrid
            items={[
              { label: "Months", value: String(summaries.length) },
              { label: "Latest revenue", value: formatMetric("money", latest?.revenue ?? null) },
              { label: "Latest food cost", value: formatMetric("percent", latest?.food_cost_pct ?? null) },
            ]}
          />
          <div className="overflow-hidden rounded-2xl bg-card shadow-card ring-1 ring-foreground/[0.06]">
            {summaries.map((summary) => (
              <ListRow
                key={summary.id}
                href={`/analytics/monthly/${monthParam(summary.month)}`}
                title={formatMonth(summary.month)}
                meta={[
                  formatMetric("money", summary.revenue) + " revenue",
                  formatMetric("money", summary.net) + " net",
                  formatMetric("percent", summary.food_cost_pct) + " food cost",
                ].join(" · ")}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
