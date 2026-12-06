import { loadMonthlySummaries } from "../data";
import { MonthlyListView } from "./monthly-view";

export default async function AnalyticsMonthlyPage() {
  const loaded = await loadMonthlySummaries();
  return (
    <MonthlyListView status={loaded.status} message={loaded.message} summaries={loaded.rows} />
  );
}
