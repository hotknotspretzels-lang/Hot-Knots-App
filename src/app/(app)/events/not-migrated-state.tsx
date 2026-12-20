export function NotMigratedState({ view }: { view: string }) {
  return (
    <div className="rounded-2xl bg-card px-4 py-8 text-center shadow-card ring-1 ring-foreground/[0.06]">
      <p className="text-sm font-semibold">Event results are not in the database yet</p>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
        {view} will fill in after `0020_event_results.sql` is applied. Upcoming
        events still work as usual.
      </p>
    </div>
  );
}
