"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const TABS = [
  {
    href: "/analytics",
    label: "Events",
    active: (pathname: string) =>
      pathname === "/analytics" || pathname.startsWith("/analytics/events"),
  },
  {
    href: "/analytics/items",
    label: "Items",
    active: (pathname: string) => pathname.startsWith("/analytics/items"),
  },
  {
    href: "/analytics/costs",
    label: "Costs",
    active: (pathname: string) => pathname.startsWith("/analytics/costs"),
  },
  {
    href: "/analytics/monthly",
    label: "Monthly",
    active: (pathname: string) => pathname.startsWith("/analytics/monthly"),
  },
];

export function AnalyticsTabs() {
  const pathname = usePathname();

  return (
    <div className="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
      <nav
        aria-label="Analytics"
        className="flex h-11 w-max min-w-full items-center gap-1 rounded-full bg-muted p-1"
      >
        {TABS.map((tab) => {
          const active = tab.active(pathname);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "inline-flex h-9 min-w-[4.75rem] flex-1 items-center justify-center rounded-full px-3 text-sm font-semibold whitespace-nowrap focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none",
                active
                  ? "bg-background text-foreground shadow-sm"
                  : "text-foreground/60 hover:text-foreground",
              )}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
