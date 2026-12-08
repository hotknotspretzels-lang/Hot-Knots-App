import type { TodoItem, TodoPriority } from "@/lib/types";

const PRIORITY_RANK: Record<TodoPriority, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

const DATE_KEY = /^(\d{4})-(\d{2})-(\d{2})$/;

export type DueDateTone = "overdue" | "soon" | "later";

export function isTodoPriority(value: string | null | undefined): value is TodoPriority {
  return value === "high" || value === "medium" || value === "low";
}

function priorityRank(priority: string | null | undefined): number {
  return isTodoPriority(priority) ? PRIORITY_RANK[priority] : 3;
}

function dateKey(value: string | null | undefined): string | null {
  if (!value) return null;
  const day = value.slice(0, 10);
  return DATE_KEY.test(day) ? day : null;
}

function compareDateKeys(a: string | null, b: string | null): number {
  if (a === b) return 0;
  if (!a) return 1;
  if (!b) return -1;
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}

// High first, then the soonest due date, with empty due dates last.
// Equal items keep the list's existing created_at order.
export function compareTodoItems(a: TodoItem, b: TodoItem): number {
  const byPriority = priorityRank(a.priority) - priorityRank(b.priority);
  if (byPriority !== 0) return byPriority;

  const byDue = compareDateKeys(dateKey(a.due_date), dateKey(b.due_date));
  if (byDue !== 0) return byDue;

  if (a.created_at < b.created_at) return -1;
  if (a.created_at > b.created_at) return 1;
  if (a.id < b.id) return -1;
  if (a.id > b.id) return 1;
  return 0;
}

export function localDateKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function addCalendarDays(dateKeyValue: string, days: number): string {
  const [year, month, day] = dateKeyValue.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + days);
  return localDateKey(date);
}

function formatCalendarDate(day: string): string {
  const match = DATE_KEY.exec(day);
  if (!match) return day;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

// `today` is the viewer's local calendar day. An empty today (used during
// server render) skips overdue and soon styling so the markup matches
// hydration before the phone's date is known.
// Soon is today through the next 3 calendar days. Earlier than today is overdue.
export function formatTodoDueDate(
  value: string,
  today: string,
): { label: string; tone: DueDateTone } {
  const day = dateKey(value);
  if (!day) return { label: value, tone: "later" };
  const label = formatCalendarDate(day);
  if (!today) return { label, tone: "later" };
  if (day < today) return { label: `${label} · Overdue`, tone: "overdue" };
  if (day <= addCalendarDays(today, 3)) {
    return {
      label: day === today ? `${label} · Today` : label,
      tone: "soon",
    };
  }
  return { label, tone: "later" };
}

function optionalDate(formData: FormData, key: string): string | null {
  const raw = String(formData.get(key) ?? "").trim();
  if (!DATE_KEY.test(raw)) return null;
  const parsed = new Date(`${raw}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== raw) {
    return null;
  }
  return raw;
}

export function todoDetailsFromForm(formData: FormData): {
  due_date: string | null;
  priority: TodoPriority | null;
  notes: string | null;
} {
  const priorityRaw = String(formData.get("priority") ?? "").trim();
  const notes = String(formData.get("notes") ?? "").trim();
  return {
    due_date: optionalDate(formData, "due_date"),
    priority: isTodoPriority(priorityRaw) ? priorityRaw : null,
    notes: notes || null,
  };
}
