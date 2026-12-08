import { loadEventResults } from "./data";
import { EventsAnalyticsView } from "./events-view";

export default async function AnalyticsPage() {
  const loaded = await loadEventResults();
  return (
    <EventsAnalyticsView
      status={loaded.status}
      message={loaded.message}
      results={loaded.rows}
    />
  );
}
