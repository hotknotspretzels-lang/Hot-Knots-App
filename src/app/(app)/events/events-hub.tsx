import { Suspense } from "react";
import Link from "next/link";
import type { Contact, Event, EventResult } from "@/lib/types";
import { summarizeSpots, todayKey } from "@/lib/event-results";
import { PageHeader } from "@/components/page-header";
import { cn } from "@/lib/utils";
import { AddEventDialog } from "./add-event-dialog";
import { SpotsScorecard } from "./spots-scorecard";
import { PastRuns } from "./past-runs";
import { UpcomingEvents } from "./upcoming-events";

const TABS = [
  { id: "spots", label: "Spots" },
  { id: "runs", label: "Past runs" },
  { id: "upcoming", label: "Upcoming" },
] as const;

export function EventsHub({
  events,
  contacts,
  results,
  migrated,
  basePath,
  tab = "spots",
  sort,
  verdict,
  type,
  runSort,
  preview = false,
}: {
  events: Event[];
  contacts: Contact[];
  results: EventResult[];
  migrated: boolean;
  basePath: string;
  tab?: string;
  sort?: string;
  verdict?: string;
  type?: string;
  runSort?: string;
  preview?: boolean;
}) {
  const spots = summarizeSpots(results);
  const activeTab = tab === "runs" || tab === "upcoming" ? tab : "spots";
  const today = todayKey();
  const upcomingEvents = [...events]
    .filter((event) => (event.end_date ?? event.event_date) >= today)
    .sort((a, b) => a.event_date.localeCompare(b.event_date));
  const otherEvents = [...events]
    .filter((event) => (event.end_date ?? event.event_date) < today)
    .sort((a, b) => b.event_date.localeCompare(a.event_date));

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Events"
        description="See which spots to repeat, change, or drop — then keep booking the calendar."
        actions={preview ? null : <AddEventDialog contacts={contacts} />}
      />

      <div className="inline-flex w-full max-w-md rounded-full bg-muted p-1">
        {TABS.map((item) => (
          <Link
            key={item.id}
            href={`${basePath}?tab=${item.id}`}
            className={cn(
              "flex-1 rounded-full px-3 py-2 text-center text-sm font-semibold",
              activeTab === item.id
                ? "bg-background text-foreground shadow-sm"
                : "text-foreground/60",
            )}
          >
            {item.label}
          </Link>
        ))}
      </div>

      {activeTab === "spots" ? (
        <Suspense>
          <SpotsScorecard
            spots={spots}
            migrated={migrated}
            basePath={basePath}
            sort={sort}
            verdict={verdict}
            type={type}
          />
        </Suspense>
      ) : null}

      {activeTab === "runs" ? (
        <Suspense>
          <PastRuns
            results={results}
            migrated={migrated}
            basePath={basePath}
            sort={runSort}
          />
        </Suspense>
      ) : null}

      {activeTab === "upcoming" ? (
        <div className="flex flex-col gap-6">
          <UpcomingEvents
            events={upcomingEvents}
            contacts={contacts}
            spots={spots}
            canAdd={!preview}
            eventHref={(event) =>
              preview ? `${basePath}?tab=upcoming` : `/events/${event.id}`
            }
          />
          {otherEvents.length > 0 ? (
            <div className="flex flex-col gap-3">
              <p className="text-[11px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
                Earlier calendar events
              </p>
              <UpcomingEvents
                events={otherEvents}
                contacts={contacts}
                spots={spots}
                canAdd={false}
                eventHref={(event) =>
                  preview ? `${basePath}?tab=upcoming` : `/events/${event.id}`
                }
              />
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
