import { createClient } from "@/lib/supabase/server";
import type { Contact, Event } from "@/lib/types";
import { loadEventResults } from "@/lib/load-event-results";
import { EventsHub } from "./events-hub";

export default async function EventsPage({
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
  const params = await searchParams;
  const supabase = await createClient();
  const [{ data: events }, { data: contacts }, resultsState] = await Promise.all([
    supabase.from("events").select("*").order("event_date", { ascending: false }),
    supabase.from("contacts").select("*").order("name", { ascending: true }),
    loadEventResults(),
  ]);

  return (
    <EventsHub
      events={(events ?? []) as Event[]}
      contacts={(contacts ?? []) as Contact[]}
      results={resultsState.results}
      migrated={resultsState.migrated}
      basePath="/events"
      tab={params.tab}
      sort={params.sort}
      verdict={params.verdict}
      type={params.type}
      runSort={params.runSort}
    />
  );
}
