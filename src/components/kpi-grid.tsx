import { cn } from "@/lib/utils";
import { SectionLabel } from "@/components/section-label";

export function formatMoney(value: number) {
  return value.toLocaleString("en-US", { style: "currency", currency: "USD" });
}

export function KpiGrid({
  items,
}: {
  items: {
    label: string;
    value: string;
    hint?: string;
    tone?: "up" | "down";
  }[];
}) {
  const columns =
    items.length >= 4 ? "sm:grid-cols-4" : items.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2";

  return (
    <section
      className={cn(
        "grid grid-cols-2 gap-3",
        columns,
        items.length === 3 && "max-sm:[&>*:last-child]:col-span-2",
      )}
    >
      {items.map((item) => (
        <article
          key={item.label}
          className="rounded-2xl bg-card px-4 py-4 shadow-card ring-1 ring-foreground/[0.06]"
        >
          <SectionLabel>{item.label}</SectionLabel>
          <p
            className={cn(
              "mt-2 text-[1.65rem] font-bold leading-none tracking-tight tabular-nums",
              item.tone === "up" && "text-success",
              item.tone === "down" && "text-destructive",
            )}
          >
            {item.value}
          </p>
          {item.hint ? (
            <p
              className={cn(
                "mt-2 text-xs font-semibold",
                item.tone === "up"
                  ? "text-success"
                  : item.tone === "down"
                    ? "text-destructive"
                    : "text-muted-foreground",
              )}
            >
              {item.hint}
            </p>
          ) : null}
        </article>
      ))}
    </section>
  );
}
