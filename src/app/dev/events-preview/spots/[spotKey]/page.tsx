import { notFound } from "next/navigation";
import { SpotDetailView } from "@/app/(app)/events/spot-detail-view";
import { loadPreviewScorecard, previewEnabled } from "@/lib/preview-scorecard";

export const dynamic = "force-dynamic";

export default async function PreviewSpotPage({
  params,
}: {
  params: Promise<{ spotKey: string }>;
}) {
  if (!previewEnabled()) notFound();
  const { spotKey } = await params;
  const { results } = loadPreviewScorecard();
  return (
    <SpotDetailView
      spotKey={spotKey}
      results={results}
      migrated
      basePath="/dev/events-preview"
    />
  );
}
