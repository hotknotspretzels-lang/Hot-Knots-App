import { INQUIRY_STATUS_LABELS, type Inquiry } from "@/lib/types";

export function inquiryBadge(inquiry: Pick<Inquiry, "status" | "is_read">): {
  label: string;
  variant: "default" | "secondary" | "success" | "outline";
} {
  if (inquiry.status === "booked") {
    return { label: INQUIRY_STATUS_LABELS.booked, variant: "success" };
  }
  if (inquiry.status === "declined") {
    return { label: INQUIRY_STATUS_LABELS.declined, variant: "outline" };
  }
  if (inquiry.is_read && inquiry.status === "new") {
    return { label: "Read", variant: "secondary" };
  }
  return {
    label: INQUIRY_STATUS_LABELS[inquiry.status],
    variant: !inquiry.is_read && inquiry.status === "new" ? "default" : "secondary",
  };
}
