import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import type { Contact, Event } from "@/lib/types";
import { EVENT_TYPE_LABELS } from "@/lib/types";
import { formatDateRange } from "@/lib/event-days";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ListRow } from "@/components/list-row";
import { PageHeader } from "@/components/page-header";
import { StatusPill, type StatusTone } from "@/components/status-pill";
import { AddEventDialog } from "./add-event-dialog";

const STATUS_TONE: Record<Event["status"], StatusTone> = {
  planned: "brand",
  completed: "success",
  cancelled: "neutral",
};

export default async function EventsPage() {
  const supabase = await createClient();
  const [{ data: events }, { data: contacts }] = await Promise.all([
    supabase.from("events").select("*").order("event_date", { ascending: false }),
    supabase.from("contacts").select("*").order("name", { ascending: true }),
  ]);

  const eventList = (events ?? []) as Event[];
  const contactList = (contacts ?? []) as Contact[];

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Events"
        description="Every festival, catering gig, and market you've worked or booked."
        actions={<AddEventDialog contacts={contactList} />}
      />

      <div className="overflow-hidden rounded-2xl bg-card shadow-card ring-1 ring-foreground/[0.06] md:hidden">
        {eventList.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-muted-foreground">
            No events yet. Add your first event to start logging sales.
          </p>
        ) : (
          eventList.map((event) => (
            <ListRow
              key={event.id}
              href={`/events/${event.id}`}
              kicker={formatDateRange(event.event_date, event.end_date)}
              title={event.name}
              meta={[EVENT_TYPE_LABELS[event.event_type], event.location].filter(Boolean).join(" · ")}
              trailing={
                <StatusPill tone={STATUS_TONE[event.status]}>{event.status}</StatusPill>
              }
            />
          ))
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
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {eventList.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="text-center text-muted-foreground">
                No events yet. Add your first event to start logging sales.
              </TableCell>
            </TableRow>
          ) : (
            eventList.map((event) => (
              <TableRow key={event.id} className="cursor-pointer">
                <TableCell>
                  <Link href={`/events/${event.id}`} className="block">
                    {formatDateRange(event.event_date, event.end_date)}
                  </Link>
                </TableCell>
                <TableCell className="font-medium">
                  <Link href={`/events/${event.id}`} className="block">
                    {event.name}
                  </Link>
                </TableCell>
                <TableCell>{EVENT_TYPE_LABELS[event.event_type]}</TableCell>
                <TableCell>{event.location ?? "—"}</TableCell>
                <TableCell>
                  <StatusPill tone={STATUS_TONE[event.status]}>{event.status}</StatusPill>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
      </div>
    </div>
  );
}
