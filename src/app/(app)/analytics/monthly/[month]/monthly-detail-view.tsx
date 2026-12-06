import { KpiGrid } from "@/components/kpi-grid";
import { BackLink, PageHeader } from "@/components/page-header";
import { formatMetric, formatMonth } from "@/lib/analytics";
import type { MonthlySummary } from "@/lib/types";
import { AnalyticsSection, JsonBlocks } from "../../ui";

export function MonthlyDetailView({ summary }: { summary: MonthlySummary }) {
  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        eyebrow={<BackLink href="/analytics/monthly">Monthly</BackLink>}
        title={formatMonth(summary.month)}
        description="Revenue, food cost, how events ranked, and what to change."
      />
      <KpiGrid
        items={[
          { label: "Revenue", value: formatMetric("money", summary.revenue) },
          { label: "Net", value: formatMetric("money", summary.net) },
          { label: "Food cost", value: formatMetric("percent", summary.food_cost_pct) },
        ]}
      />
      <AnalyticsSection title="Rankings">
        <JsonBlocks value={summary.rankings} />
      </AnalyticsSection>
      <AnalyticsSection title="Menu matrix">
        <JsonBlocks value={summary.menu_matrix} />
      </AnalyticsSection>
      <AnalyticsSection title="Actions">
        <JsonBlocks value={summary.actions} />
      </AnalyticsSection>
    </div>
  );
}
