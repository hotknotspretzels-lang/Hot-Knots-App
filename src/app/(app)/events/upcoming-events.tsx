import Link from "next/link";
import type { Contact, Event } from "@/lib/types";
import { EVENT_TYPE_LABELS } from "@/lib/types";
import { formatDateRange } from "@/lib/event-days";
import { formatHourly, matchSpotForEvent, type SpotSummary } from "@/lib/event-results";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ListRow } from "@/components/list-row";
import { StatusPill, type StatusTone } from "@/components/status-pill";
import { AddEventDialog } from "./add-event-dialog";
import { VerdictBadge } from "./verdict-badge";

const STATUS_TONE: Record<Event["status"], StatusTone> = {
  planned: "brand",
  completed: "success",
  cancelled: "neutral",
};

export function UpcomingEvents({
  events,
  contacts,
  spots,
  eventHref,
  canAdd = true,
}: {
  events: Event[];
  contacts: Contact[];
  spots: SpotSummary[];
  eventHref: (event: Event) => string;
  canAdd?: boolean;
}) {
  return (
    <div className="flex flex-col gap-4">
      {canAdd ? (
        <div className="flex justify-end">
          <AddEventDialog contacts={contacts} />
        </div>
      ) : null}

      <div className="overflow-hidden rounded-2xl bg-card shadow-card ring-1 ring-foreground/[0.06] md:hidden">
        {events.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-muted-foreground">
            No events yet. Add your first event to start logging sales.
          </p>
        ) : (
          events.map((event) => {
            const spot = matchSpotForEvent(event, spots);
            return (
              <ListRow
                key={event.id}
                href={eventHref(event)}
                kicker={formatDateRange(event.event_date, event.end_date)}
                title={event.name}
                meta={[EVENT_TYPE_LABELS[event.event_type], event.location]
                  .filter(Boolean)
                  .join(" · ")}
                trailing={
                  <span className="flex flex-col items-end gap-1">
                    <StatusPill tone={STATUS_TONE[event.status]}>{event.status}</StatusPill>
                    {spot ? (
                      <span className="flex items-center gap-1">
                        <VerdictBadge verdict={spot.verdict} />
                        <span className="text-[10px] font-semibold tabular-nums text-muted-foreground">
                          {formatHourly(spot.weightedNetPerHour)}
                        </span>
                      </span>
                    ) : null}
                  </span>
                }
              />
            );
          })
        )}
      </div>

      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Track record</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {events.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-muted-foreground">
                  No events yet. Add your first event to start logging sales.
                </TableCell>
              </TableRow>
            ) : (
              events.map((event) => {
                const spot = matchSpotForEvent(event, spots);
                return (
                  <TableRow key={event.id} className="cursor-pointer">
                    <TableCell>
                      <Link href={eventHref(event)} className="block">
                        {formatDateRange(event.event_date, event.end_date)}
                      </Link>
                    </TableCell>
                    <TableCell className="font-medium">
                      <Link href={eventHref(event)} className="block">
                        {event.name}
                      </Link>
                    </TableCell>
                    <TableCell>{EVENT_TYPE_LABELS[event.event_type]}</TableCell>
                    <TableCell>{event.location ?? "—"}</TableCell>
                    <TableCell>
                      {spot ? (
                        <span className="inline-flex items-center gap-1.5">
                          <VerdictBadge verdict={spot.verdict} />
                          <span className="text-xs font-semibold tabular-nums text-muted-foreground">
                            {formatHourly(spot.weightedNetPerHour)}
                          </span>
                        </span>
                      ) : (
                        "—"
                      )}
                    </TableCell>
                    <TableCell>
                      <StatusPill tone={STATUS_TONE[event.status]}>{event.status}</StatusPill>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
