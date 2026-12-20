import { StatusPill, type StatusTone } from "@/components/status-pill";
import type { CostFigureStatus, EventVerdict } from "@/lib/types";
import { EVENT_VERDICT_LABELS } from "@/lib/types";

const VERDICT_TONE: Record<EventVerdict, StatusTone> = {
  repeat: "success",
  repeat_with_changes: "warning",
  drop: "danger",
};

export function VerdictBadge({
  verdict,
  className,
}: {
  verdict: EventVerdict | null;
  className?: string;
}) {
  if (!verdict) {
    return (
      <StatusPill tone="neutral" className={className}>
        Unrated
      </StatusPill>
    );
  }
  return (
      <StatusPill
        tone={VERDICT_TONE[verdict]}
        className={`h-auto min-h-5 whitespace-normal py-0.5 text-center leading-tight ${className ?? ""}`}
      >
        {EVENT_VERDICT_LABELS[verdict]}
      </StatusPill>
  );
}

export function FigureStatusBadge({
  status,
}: {
  status: CostFigureStatus | null | undefined;
}) {
  if (!status) return null;
  return (
    <StatusPill tone={status === "confirmed" ? "success" : "warning"}>
      {status === "confirmed" ? "Confirmed" : "Estimate"}
    </StatusPill>
  );
}
