import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { formatMoney } from "@/components/kpi-grid";
import { StatusPill, type StatusTone } from "@/components/status-pill";
import { formatMetric, labelTitle } from "@/lib/analytics";
import type { EventVerdict, PriceLabel } from "@/lib/types";

export const MIGRATION_NOTICE =
  "These analytics tables are not in the database yet. Apply migrations 0019 through 0023 in supabase/migrations from the Supabase SQL editor. Opening this page does not apply them.";

const VERDICT_TONE: Record<EventVerdict, StatusTone> = {
  REPEAT: "success",
  "REPEAT WITH CHANGES": "warning",
  DROP: "danger",
};

export function AnalyticsNotice({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-2xl bg-card px-4 py-10 text-center shadow-card ring-1 ring-foreground/[0.06]">
      <p className="text-sm font-semibold">{title}</p>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">{body}</p>
    </div>
  );
}

export function AnalyticsSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-[11px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
        {title}
      </h2>
      {children}
    </section>
  );
}

export function VerdictPill({ verdict }: { verdict: EventVerdict }) {
  return <StatusPill tone={VERDICT_TONE[verdict]}>{verdict}</StatusPill>;
}

export function LabelPill({ label }: { label: PriceLabel }) {
  return (
    <StatusPill tone={label === "CONFIRMED" ? "success" : "warning"}>{label}</StatusPill>
  );
}

export function ResultLink({
  href,
  kicker,
  title,
  meta,
  verdict,
}: {
  href: string;
  kicker?: string;
  title: string;
  meta?: string;
  verdict?: EventVerdict | null;
}) {
  return (
    <Link
      href={href}
      className="block border-b border-border/80 px-4 py-3.5 last:border-b-0 active:bg-muted/70"
    >
      <span className="flex items-start justify-between gap-3">
        <span className="min-w-0">
          {kicker ? (
            <span className="block text-[11px] font-bold tracking-[0.12em] text-muted-foreground uppercase">
              {kicker}
            </span>
          ) : null}
          <span className="block truncate text-[15px] font-semibold tracking-tight">{title}</span>
          {meta ? <span className="mt-0.5 block text-xs text-muted-foreground">{meta}</span> : null}
        </span>
        <ChevronRight className="mt-1 size-4 shrink-0 text-muted-foreground/70" />
      </span>
      {verdict ? (
        <span className="mt-2 block">
          <VerdictPill verdict={verdict} />
        </span>
      ) : null}
    </Link>
  );
}

function formatJsonValue(key: string, value: unknown): string {
  if (value == null || value === "") return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "number") {
    if (/pct|percent/.test(key)) return formatMetric("percent", value);
    if (
      /(^|_)net($|_)|price|cost|revenue|profit|gross|fee|tip|discount|refund|amount|ticket|sales/.test(
        key,
      )
    ) {
      return formatMoney(value);
    }
    if (/hour/.test(key)) return formatMetric("hours", value);
    return formatMetric("number", value);
  }
  if (typeof value === "string") return value;
  return JSON.stringify(value);
}

function FieldList({ value }: { value: unknown }) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return <p className="text-sm">{value == null ? "—" : String(value)}</p>;
  }
  const entries = Object.entries(value as Record<string, unknown>);
  if (!entries.length) return <p className="text-sm text-muted-foreground">Nothing saved yet.</p>;
  return (
    <dl className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      {entries.map(([key, entry]) => (
        <div key={key} className="min-w-0">
          <dt className="text-[11px] font-bold tracking-[0.12em] text-muted-foreground uppercase">
            {labelTitle(key)}
          </dt>
          <dd className="mt-0.5 text-sm font-semibold break-words tabular-nums">
            {formatJsonValue(key, entry)}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function JsonBlocks({ value }: { value: unknown }) {
  if (value == null || (Array.isArray(value) && value.length === 0)) {
    return <p className="text-sm text-muted-foreground">Nothing saved yet.</p>;
  }

  if (Array.isArray(value)) {
    return (
      <ul className="flex flex-col gap-2">
        {value.map((entry, index) => (
          <li
            key={index}
            className="rounded-2xl bg-card px-4 py-3 shadow-card ring-1 ring-foreground/[0.06]"
          >
            {typeof entry === "string" ? (
              <p className="text-sm font-semibold">{entry}</p>
            ) : (
              <FieldList value={entry} />
            )}
          </li>
        ))}
      </ul>
    );
  }

  return (
    <div className="rounded-2xl bg-card px-4 py-3 shadow-card ring-1 ring-foreground/[0.06]">
      <FieldList value={value} />
    </div>
  );
}
