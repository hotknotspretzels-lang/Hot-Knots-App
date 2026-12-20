import { createClient } from "@/lib/supabase/server";
import {
  isMissingEventResultsTable,
  normalizeEventResult,
} from "@/lib/event-results";
import type { EventResult } from "@/lib/types";

export async function loadEventResults(): Promise<{
  results: EventResult[];
  migrated: boolean;
}> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("event_results")
    .select("*")
    .order("event_date", { ascending: false });

  if (error) {
    if (isMissingEventResultsTable(error)) {
      return { results: [], migrated: false };
    }
    return { results: [], migrated: false };
  }

  return {
    results: ((data ?? []) as Record<string, unknown>[]).map(normalizeEventResult),
    migrated: true,
  };
}
