import { loadCostAnalytics } from "../data";
import { CostsAnalyticsView } from "./costs-view";

export default async function AnalyticsCostsPage() {
  const loaded = await loadCostAnalytics();
  return <CostsAnalyticsView book={loaded.book} alerts={loaded.alerts} />;
}
