import { notFound } from "next/navigation";
import { RunDetailView } from "@/app/(app)/events/run-detail-view";
import { loadPreviewScorecard, previewEnabled } from "@/lib/preview-scorecard";

export const dynamic = "force-dynamic";

export default async function PreviewRunPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  if (!previewEnabled()) notFound();
  const { id } = await params;
  const { results } = loadPreviewScorecard();
  return (
    <RunDetailView
      id={decodeURIComponent(id)}
      results={results}
      migrated
      basePath="/dev/events-preview"
      readOnly
    />
  );
}
