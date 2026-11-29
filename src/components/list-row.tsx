import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function ListRow({
  href,
  title,
  meta,
  kicker,
  trailing,
  className,
}: {
  href: string;
  title: string;
  meta?: string | null;
  kicker?: string | null;
  trailing?: React.ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-3 border-b border-border/80 px-4 py-3.5 last:border-b-0 active:bg-muted/70",
        className,
      )}
    >
      <span className="min-w-0 flex-1">
        {kicker ? (
          <span className="block text-[11px] font-bold tracking-[0.12em] text-muted-foreground uppercase">
            {kicker}
          </span>
        ) : null}
        <span className="block truncate text-[15px] font-semibold tracking-tight">{title}</span>
        {meta ? (
          <span className="mt-0.5 block truncate text-xs text-muted-foreground">{meta}</span>
        ) : null}
      </span>
      {trailing}
      <ChevronRight className="size-4 shrink-0 text-muted-foreground/70" />
    </Link>
  );
}
