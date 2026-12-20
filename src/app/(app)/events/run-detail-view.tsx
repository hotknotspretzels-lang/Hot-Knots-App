import { notFound } from "next/navigation";
import { formatHourly } from "@/lib/event-results";
import { formatMoney } from "@/components/kpi-grid";
import { BackLink, PageHeader } from "@/components/page-header";
import { KpiGrid } from "@/components/kpi-grid";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SectionLabel } from "@/components/section-label";
import { EVENT_RESULT_TYPE_LABELS, type EventResult } from "@/lib/types";
import { FigureStatusBadge, VerdictBadge } from "./verdict-badge";
import { NotMigratedState } from "./not-migrated-state";
import { RunEditForm } from "./run-edit-form";
import { formatTimeRange } from "@/lib/event-days";

function formatDay(value: string) {
  return new Date(`${value}T00:00:00`).toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function money(value: number | null) {
  return value == null ? "—" : formatMoney(value);
}

export function RunDetailView({
  id,
  results,
  migrated,
  basePath,
  readOnly = false,
}: {
  id: string;
  results: EventResult[];
  migrated: boolean;
  basePath: string;
  readOnly?: boolean;
}) {
  if (!migrated) {
    return (
      <div className="flex flex-col gap-5">
        <PageHeader
          eyebrow={<BackLink href={`${basePath}?tab=runs`}>Past runs</BackLink>}
          title="Run"
        />
        <NotMigratedState view="This run" />
      </div>
    );
  }

  const run = results.find((entry) => entry.id === id);
  if (!run) notFound();

  const units = Object.entries(run.units_sold).sort((a, b) => b[1] - a[1]);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        eyebrow={<BackLink href={`${basePath}?tab=runs`}>Past runs</BackLink>}
        title={run.event_name}
        description={`${formatDay(run.event_date)} · ${run.spot_name} · ${
          EVENT_RESULT_TYPE_LABELS[run.event_type]
        }`}
        actions={<VerdictBadge verdict={run.verdict} />}
      />

      <KpiGrid
        items={[
          { label: "Net sales", value: money(run.net_sales) },
          { label: "Orders", value: run.orders == null ? "—" : String(run.orders) },
          { label: "Avg ticket", value: money(run.avg_ticket) },
          { label: "Net / hr", value: formatHourly(run.net_profit_per_hour) },
        ]}
      />

      <Card>
        <CardHeader>
          <CardTitle>Money</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div>
            <SectionLabel>Gross sales</SectionLabel>
            <p className="mt-1 font-bold tabular-nums">{money(run.gross_sales)}</p>
          </div>
          <div>
            <SectionLabel>Square fees</SectionLabel>
            <p className="mt-1 font-bold tabular-nums">{money(run.square_fees)}</p>
          </div>
          <div>
            <SectionLabel>Booth fee</SectionLabel>
            <p className="mt-1 flex items-center gap-1.5 font-bold tabular-nums">
              {money(run.booth_fee)}
              <FigureStatusBadge status={run.booth_fee_status} />
            </p>
          </div>
          <div>
            <SectionLabel>Food & packaging</SectionLabel>
            <p className="mt-1 flex flex-wrap items-center gap-1.5 font-bold tabular-nums">
              {money(run.food_pkg_cost)}
              {run.food_cost_pct != null ? ` · ${run.food_cost_pct.toFixed(1)}%` : ""}
              <FigureStatusBadge status={run.food_cost_status} />
            </p>
          </div>
          <div>
            <SectionLabel>Net profit</SectionLabel>
            <p className="mt-1 flex items-center gap-1.5 font-bold tabular-nums">
              {money(run.net_profit)}
              <FigureStatusBadge
                status={
                  run.food_cost_status === "estimate" || run.booth_fee_status === "estimate"
                    ? "estimate"
                    : run.food_cost_status
                }
              />
            </p>
          </div>
          <div>
            <SectionLabel>Tips</SectionLabel>
            <p className="mt-1 font-bold tabular-nums">{money(run.tips)}</p>
          </div>
          <div>
            <SectionLabel>Tax</SectionLabel>
            <p className="mt-1 font-bold tabular-nums">{money(run.tax)}</p>
          </div>
          <div>
            <SectionLabel>Card / cash</SectionLabel>
            <p className="mt-1 font-bold tabular-nums">
              {run.card_orders ?? "—"} / {run.cash_orders ?? "—"}
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Window</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div>
            <SectionLabel>Scheduled</SectionLabel>
            <p className="mt-1 text-sm font-semibold">
              {formatTimeRange(run.scheduled_start, run.scheduled_end) ?? "—"}
            </p>
          </div>
          <div>
            <SectionLabel>Hours</SectionLabel>
            <p className="mt-1 font-bold tabular-nums">
              {run.actual_hours ?? run.scheduled_hours ?? "—"}
            </p>
          </div>
          <div>
            <SectionLabel>First / last sale</SectionLabel>
            <p className="mt-1 text-sm font-semibold">
              {formatTimeRange(run.first_sale, run.last_sale) ?? "—"}
            </p>
          </div>
          <div>
            <SectionLabel>Active window</SectionLabel>
            <p className="mt-1 font-bold tabular-nums">
              {run.active_sales_window_hours == null
                ? "—"
                : `${run.active_sales_window_hours.toFixed(2)} hr`}
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Units sold</CardTitle>
        </CardHeader>
        <CardContent>
          {units.length === 0 ? (
            <p className="text-sm text-muted-foreground">No unit mix logged.</p>
          ) : (
            <ul className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-3">
              {units.map(([name, qty]) => (
                <li key={name} className="flex justify-between gap-2">
                  <span>{name}</span>
                  <span className="font-semibold tabular-nums">{qty}</span>
                </li>
              ))}
            </ul>
          )}
          {run.best_seller ? (
            <p className="mt-3 text-sm text-muted-foreground">Best seller: {run.best_seller}</p>
          ) : null}
        </CardContent>
      </Card>

      {run.flags.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {run.flags.map((flag) => (
            <span
              key={flag}
              className="rounded-full bg-muted px-2 py-1 text-[11px] font-semibold text-muted-foreground"
            >
              {flag}
            </span>
          ))}
        </div>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Verdict, hours, and waste</CardTitle>
        </CardHeader>
        <CardContent>
          <RunEditForm result={run} readOnly={readOnly} />
        </CardContent>
      </Card>
    </div>
  );
}
