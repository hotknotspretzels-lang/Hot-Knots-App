import { notFound } from "next/navigation";
import { EventsHub } from "@/app/(app)/events/events-hub";
import { loadPreviewScorecard, previewEnabled } from "@/lib/preview-scorecard";

export const dynamic = "force-dynamic";

export default async function EventsPreviewPage({
  searchParams,
}: {
  searchParams: Promise<{
    tab?: string;
    sort?: string;
    verdict?: string;
    type?: string;
    runSort?: string;
  }>;
}) {
  if (!previewEnabled()) notFound();
  const params = await searchParams;
  const { results, upcoming } = loadPreviewScorecard();

  return (
    <EventsHub
      events={upcoming}
      contacts={[]}
      results={results}
      migrated
      basePath="/dev/events-preview"
      tab={params.tab}
      sort={params.sort}
      verdict={params.verdict}
      type={params.type}
      runSort={params.runSort}
      preview
    />
  );
}
