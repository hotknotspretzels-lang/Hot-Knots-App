import { formatMoney } from "@/components/kpi-grid";
import { KpiGrid } from "@/components/kpi-grid";
import { PageHeader } from "@/components/page-header";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDay, formatSignedPercent, formatTimestamp, formatUnitCost } from "@/lib/analytics";
import { PRICE_BOOK_CATEGORY_LABELS, type PriceAlert, type PriceBookEntry } from "@/lib/types";
import type { LoadResult } from "../data";
import { AnalyticsNotice, AnalyticsSection, LabelPill, MIGRATION_NOTICE } from "../ui";

function packLabel(entry: PriceBookEntry): string {
  const size = Number.isInteger(entry.pack_size)
    ? entry.pack_size.toLocaleString("en-US")
    : entry.pack_size.toLocaleString("en-US", { maximumFractionDigits: 3 });
  return `${size} ${entry.pack_unit}`;
}

function PriceCard({ entry }: { entry: PriceBookEntry }) {
  return (
    <article className="border-b border-border/80 px-4 py-3.5 last:border-b-0">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-bold tracking-[0.12em] text-muted-foreground uppercase">
            {PRICE_BOOK_CATEGORY_LABELS[entry.category]}
            {entry.supplier ? ` · ${entry.supplier}` : ""}
          </p>
          <h3 className="truncate text-[15px] font-semibold tracking-tight">{entry.item_name}</h3>
          {entry.item_number ? (
            <p className="text-xs text-muted-foreground">#{entry.item_number}</p>
          ) : null}
        </div>
        <LabelPill label={entry.label} />
      </div>
      <p className="mt-2 text-sm tabular-nums">
        {packLabel(entry)} · {formatMoney(entry.pack_price)}
      </p>
      <p className="text-sm font-semibold tabular-nums">
        {formatUnitCost(entry.unit_cost)} / {entry.unit}
      </p>
      <p className="mt-1 text-xs text-muted-foreground">
        {formatDay(entry.price_date)}
        {entry.source ? ` · ${entry.source}` : ""}
      </p>
    </article>
  );
}

function AlertCard({ alert }: { alert: PriceAlert }) {
  const rose = alert.pct_change != null && alert.pct_change > 0;
  const fell = alert.pct_change != null && alert.pct_change < 0;
  return (
    <article className="rounded-2xl bg-card px-4 py-3 shadow-card ring-1 ring-foreground/[0.06]">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-sm font-semibold">{alert.item}</h3>
        <p
          className={
            rose
              ? "text-sm font-bold text-destructive tabular-nums"
              : fell
                ? "text-sm font-bold text-success tabular-nums"
                : "text-sm font-bold tabular-nums"
          }
        >
          {formatSignedPercent(alert.pct_change)}
        </p>
      </div>
      <p className="mt-1 text-sm tabular-nums text-muted-foreground">
        {formatUnitCost(alert.old_price)} → {formatUnitCost(alert.new_price)}
      </p>
      <p className="mt-1 text-sm">
        <span className="font-semibold tabular-nums">
          {formatUnitCost(alert.cost_per_knot_impact)}
        </span>{" "}
        <span className="text-muted-foreground">per knot</span>
      </p>
      {alert.detected_at ? (
        <p className="mt-1 text-xs text-muted-foreground">{formatTimestamp(alert.detected_at)}</p>
      ) : null}
    </article>
  );
}

export function CostsAnalyticsView({
  book,
  alerts,
}: {
  book: LoadResult<PriceBookEntry>;
  alerts: LoadResult<PriceAlert>;
}) {
  const estimates = book.rows.filter((entry) => entry.label === "ESTIMATE").length;
  const schemaMissing = book.status === "missing" && alerts.status === "missing";

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Analytics"
        description="Supplier prices, marked confirmed or estimated, and alerts when they move."
      />

      {schemaMissing ? (
        <AnalyticsNotice title="Analytics isn't in the database yet" body={MIGRATION_NOTICE} />
      ) : null}

      {!schemaMissing && book.status === "ok" && book.rows.length > 0 ? (
        <KpiGrid
          items={[
            { label: "Prices", value: String(book.rows.length) },
            { label: "Estimates", value: String(estimates) },
            { label: "Alerts", value: String(alerts.rows.length) },
          ]}
        />
      ) : null}

      {schemaMissing ? null : (
      <>
      <AnalyticsSection title="Price alerts">
        {alerts.status === "missing" ? (
          <AnalyticsNotice title="Price alerts aren't in the database yet" body={MIGRATION_NOTICE} />
        ) : alerts.status === "error" ? (
          <AnalyticsNotice title="Price alerts couldn't load" body={alerts.message ?? "Try again in a minute."} />
        ) : alerts.rows.length === 0 ? (
          <p className="text-sm text-muted-foreground">No price changes detected yet.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {alerts.rows.map((alert) => (
              <li key={alert.id}>
                <AlertCard alert={alert} />
              </li>
            ))}
          </ul>
        )}
      </AnalyticsSection>

      <AnalyticsSection title="Price book">
        {book.status === "missing" ? (
          <AnalyticsNotice title="The price book isn't in the database yet" body={MIGRATION_NOTICE} />
        ) : book.status === "error" ? (
          <AnalyticsNotice title="The price book couldn't load" body={book.message ?? "Try again in a minute."} />
        ) : book.rows.length === 0 ? (
          <AnalyticsNotice
            title="No prices yet"
            body="Confirmed prices were checked against a supplier. Estimated prices are a placeholder until an invoice lands."
          />
        ) : (
          <>
            <p className="text-sm text-muted-foreground">
              Confirmed prices were checked against a supplier or invoice. Estimated prices are still a guess.
            </p>
            <div className="overflow-hidden rounded-2xl bg-card shadow-card ring-1 ring-foreground/[0.06] md:hidden">
              {book.rows.map((entry) => (
                <PriceCard key={entry.id} entry={entry} />
              ))}
            </div>
            <div className="hidden md:block">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Item</TableHead>
                    <TableHead>Supplier</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Pack</TableHead>
                    <TableHead>Unit cost</TableHead>
                    <TableHead>Label</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {book.rows.map((entry) => (
                    <TableRow key={entry.id}>
                      <TableCell>{formatDay(entry.price_date)}</TableCell>
                      <TableCell>
                        <span className="font-medium">{entry.item_name}</span>
                        {entry.item_number ? (
                          <span className="mt-0.5 block text-xs text-muted-foreground">
                            #{entry.item_number}
                          </span>
                        ) : null}
                        {entry.source ? (
                          <span className="mt-0.5 block text-xs text-muted-foreground">{entry.source}</span>
                        ) : null}
                      </TableCell>
                      <TableCell>{entry.supplier ?? "—"}</TableCell>
                      <TableCell>{PRICE_BOOK_CATEGORY_LABELS[entry.category]}</TableCell>
                      <TableCell className="tabular-nums">
                        {packLabel(entry)} · {formatMoney(entry.pack_price)}
                      </TableCell>
                      <TableCell className="tabular-nums">
                        {formatUnitCost(entry.unit_cost)} / {entry.unit}
                      </TableCell>
                      <TableCell>
                        <LabelPill label={entry.label} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </>
        )}
      </AnalyticsSection>
      </>
      )}
    </div>
  );
}
