"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { EventVerdict } from "@/lib/types";

function optionalNumber(formData: FormData, key: string): number | null {
  const raw = String(formData.get(key) ?? "").trim();
  if (!raw) return null;
  const n = Number(raw);
  return Number.isNaN(n) ? null : n;
}

export async function updateEventResult(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const verdictRaw = String(formData.get("verdict") ?? "").trim();
  const verdict = (
    ["repeat", "repeat_with_changes", "drop"] as EventVerdict[]
  ).includes(verdictRaw as EventVerdict)
    ? (verdictRaw as EventVerdict)
    : null;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  await supabase
    .from("event_results")
    .update({
      verdict,
      verdict_note: String(formData.get("verdict_note") ?? "").trim() || null,
      notes: String(formData.get("notes") ?? "").trim() || null,
      actual_hours: optionalNumber(formData, "actual_hours"),
      knots_brought: optionalNumber(formData, "knots_brought"),
      knots_wasted: optionalNumber(formData, "knots_wasted"),
    })
    .eq("id", id);

  revalidatePath("/events");
  revalidatePath(`/events/runs/${id}`);
}
