import { loadEventResults } from "@/lib/load-event-results";
import { SpotDetailView } from "../../spot-detail-view";

export default async function SpotDetailPage({
  params,
}: {
  params: Promise<{ spotKey: string }>;
}) {
  const { spotKey } = await params;
  const { results, migrated } = await loadEventResults();
  return (
    <SpotDetailView
      spotKey={spotKey}
      results={results}
      migrated={migrated}
      basePath="/events"
    />
  );
}
