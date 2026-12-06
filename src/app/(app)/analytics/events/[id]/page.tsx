import { notFound } from "next/navigation";
import { buildEventComparison, isUuid } from "@/lib/analytics";
import { loadEventResults } from "../../data";
import { AnalyticsNotice, MIGRATION_NOTICE } from "../../ui";
import { EventDetailView } from "./event-detail-view";

export default async function AnalyticsEventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!isUuid(id)) notFound();

  const loaded = await loadEventResults();
  if (loaded.status === "missing") {
    return (
      <AnalyticsNotice title="Analytics isn't in the database yet" body={MIGRATION_NOTICE} />
    );
  }
  if (loaded.status === "error") {
    return (
      <AnalyticsNotice
        title="Analytics couldn't load"
        body={loaded.message ?? "Try again in a minute."}
      />
    );
  }

  const comparison = buildEventComparison(id, loaded.rows);
  if (!comparison) notFound();
  return <EventDetailView comparison={comparison} />;
}
