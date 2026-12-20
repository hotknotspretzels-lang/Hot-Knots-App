import { readFileSync } from "fs";
import { join } from "path";
import { parseScorecardCsv, type ScorecardRow } from "@/lib/event-scorecard";
import type { Event, EventResult, EventType } from "@/lib/types";

export function previewEnabled() {
  return process.env.NODE_ENV !== "production" || process.env.EVENTS_PREVIEW === "1";
}

export function loadPreviewScorecard(): {
  results: EventResult[];
  upcoming: Event[];
} {
  const csvPath = join(process.cwd(), "scripts/data/event_scorecard.csv");
  const { results, upcoming } = parseScorecardCsv(readFileSync(csvPath, "utf8"));
  return {
    results,
    upcoming: upcoming.map(scorecardUpcomingToEvent),
  };
}

function scorecardUpcomingToEvent(row: ScorecardRow, index: number): Event {
  const eventType = (row.type || "other") as EventType;
  return {
    id: `preview-${row.date}-${index}`,
    name: row.event,
    event_date: row.date,
    event_time: row.cal_start || null,
    end_date: row.date,
    event_type: eventType in EVENT_TYPES ? eventType : "other",
    location: null,
    expected_attendance: null,
    actual_attendance: null,
    weather_condition: null,
    temperature_high: null,
    booth_fee: null,
    booth_fee_percent: null,
    status: row.calendar_status === "cancelled" ? "cancelled" : "planned",
    notes: row.booth_fee_status || null,
    is_public: true,
    contact_id: null,
    created_at: "2026-12-20T00:00:00.000Z",
  };
}

const EVENT_TYPES: Record<string, true> = {
  festival: true,
  private_catering: true,
  farmers_market: true,
  street_lot: true,
  corporate: true,
  brewery_bar: true,
  sporting_event: true,
  other: true,
};
