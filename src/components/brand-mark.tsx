import Image from "next/image";
import { cn } from "@/lib/utils";

export function BrandMark({
  size = "default",
  tone = "default",
  className,
}: {
  size?: "default" | "lg";
  tone?: "default" | "on-dark";
  className?: string;
}) {
  const large = size === "lg";

  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <Image
        src="/icon-192.png"
        alt=""
        width={large ? 56 : 36}
        height={large ? 56 : 36}
        className={cn(
          "shrink-0 rounded-lg bg-white object-cover shadow-sm",
          large ? "size-14" : "size-9",
        )}
      />
      <span className="flex min-w-0 flex-col leading-none">
        <span
          className={cn(
            "font-heading truncate",
            tone === "on-dark" ? "text-white" : "text-foreground",
            large ? "text-3xl" : "text-lg",
          )}
        >
          Hot Knots
        </span>
        <span
          className={cn(
            "mt-1 text-[10px] font-bold tracking-[0.18em] uppercase",
            tone === "on-dark" ? "text-brand-gold" : "text-primary",
          )}
        >
          Pretzels
        </span>
      </span>
    </span>
  );
}
