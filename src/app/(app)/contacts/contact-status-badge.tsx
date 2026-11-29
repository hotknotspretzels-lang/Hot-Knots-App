import { Badge } from "@/components/ui/badge";
import { CONTACT_STATUS_LABELS, type ContactStatus } from "@/lib/types";

const STATUS_VARIANT: Record<
  ContactStatus,
  "default" | "secondary" | "outline" | "destructive" | "success" | "warning"
> = {
  prospect: "outline",
  contacted: "secondary",
  awaiting_reply: "warning",
  in_conversation: "warning",
  booked: "success",
  declined: "outline",
  bounced: "destructive",
};

export function ContactStatusBadge({ status }: { status: ContactStatus | null }) {
  if (!status || !(status in CONTACT_STATUS_LABELS)) {
    return <span className="text-muted-foreground">—</span>;
  }
  return <Badge variant={STATUS_VARIANT[status]}>{CONTACT_STATUS_LABELS[status]}</Badge>;
}
