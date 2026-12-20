import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { previewEnabled } from "@/lib/preview-scorecard";

export default function EventsPreviewLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!previewEnabled()) notFound();
  return <AppShell>{children}</AppShell>;
}
