import { cn } from "@/lib/utils";

const TONES = {
  success: "bg-success-soft text-success",
  warning: "bg-brand-gold/30 text-brand-ink",
  brand: "bg-primary/10 text-primary",
  neutral: "bg-muted text-muted-foreground",
  danger: "bg-destructive/10 text-destructive",
} as const;

export type StatusTone = keyof typeof TONES;

export function StatusPill({
  tone = "neutral",
  children,
  className,
}: {
  tone?: StatusTone;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex h-5 items-center rounded-full px-2 text-[10px] font-bold tracking-wide uppercase",
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
