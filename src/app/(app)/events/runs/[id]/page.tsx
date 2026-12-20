import { loadEventResults } from "@/lib/load-event-results";
import { RunDetailView } from "../../run-detail-view";

export default async function EventRunPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { results, migrated } = await loadEventResults();
  return (
    <RunDetailView
      id={id}
      results={results}
      migrated={migrated}
      basePath="/events"
    />
  );
}
