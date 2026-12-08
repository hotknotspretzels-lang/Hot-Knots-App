import { loadItemAnalytics } from "../data";
import { ItemsAnalyticsView } from "./items-view";

export default async function AnalyticsItemsPage() {
  const loaded = await loadItemAnalytics();
  return <ItemsAnalyticsView analytics={loaded} />;
}
