import { notFound } from "next/navigation";
import { isMonthParam } from "@/lib/analytics";
import { loadMonthlySummaries } from "../../data";
import { AnalyticsNotice, MIGRATION_NOTICE } from "../../ui";
import { MonthlyDetailView } from "./monthly-detail-view";

export default async function AnalyticsMonthPage({
  params,
}: {
  params: Promise<{ month: string }>;
}) {
  const { month } = await params;
  if (!isMonthParam(month)) notFound();

  const loaded = await loadMonthlySummaries();
  if (loaded.status === "missing") {
    return (
      <AnalyticsNotice title="Analytics isn't in the database yet" body={MIGRATION_NOTICE} />
    );
  }
  if (loaded.status === "error") {
    return (
      <AnalyticsNotice
        title="Monthly summaries couldn't load"
        body={loaded.message ?? "Try again in a minute."}
      />
    );
  }

  const summary = loaded.rows.find((row) => row.month.slice(0, 7) === month);
  if (!summary) notFound();
  return <MonthlyDetailView summary={summary} />;
}
