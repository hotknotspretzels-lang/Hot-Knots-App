"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Ellipsis, X } from "lucide-react";
import { NavLinks, MORE_NAV, PRIMARY_NAV, isNavActive } from "@/components/nav-links";
import { Button } from "@/components/ui/button";
import { BrandMark } from "@/components/brand-mark";
import { SectionLabel } from "@/components/section-label";
import { cn } from "@/lib/utils";
import { logout } from "@/app/login/actions";

export function AppShell({
  userEmail,
  children,
}: {
  userEmail?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [morePath, setMorePath] = useState<string | null>(null);
  const moreOpen = morePath === pathname;
  const moreActive = MORE_NAV.some((item) => isNavActive(pathname, item.href));

  return (
    <div className="flex min-h-dvh flex-1 flex-col bg-background">
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between gap-3 border-b-2 border-brand-gold bg-brand-ink px-4 text-brand-ink-foreground md:px-6">
        <Link href="/calendar" className="min-w-0">
          <BrandMark tone="on-dark" />
        </Link>
        <div className="flex items-center gap-2">
          {userEmail ? (
            <span className="hidden max-w-56 truncate text-xs text-white/70 lg:inline">
              {userEmail}
            </span>
          ) : null}
          <form action={logout}>
            <Button
              variant="ghost"
              size="sm"
              type="submit"
              className="h-8 rounded-full bg-white/10 px-3 text-xs font-semibold text-white ring-1 ring-white/20 hover:bg-white/20 hover:text-white"
            >
              Sign out
            </Button>
          </form>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <aside className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-60 shrink-0 flex-col overflow-y-auto border-r border-border/80 bg-card px-3 py-4 md:flex">
          <NavLinks />
        </aside>

        <main className="min-w-0 flex-1 px-4 py-5 pb-32 md:px-8 md:py-8 md:pb-10">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">{children}</div>
        </main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden">
        <div className="grid grid-cols-5">
          {PRIMARY_NAV.map((item) => {
            const active = isNavActive(pathname, item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex flex-col items-center gap-1 px-1 py-2"
              >
                <Icon
                  className={cn("size-5", active ? "text-primary" : "text-muted-foreground")}
                  strokeWidth={active ? 2.4 : 2}
                />
                <span
                  className={cn(
                    "text-[10px] font-semibold",
                    active ? "text-primary" : "text-muted-foreground",
                  )}
                >
                  {item.label}
                </span>
              </Link>
            );
          })}
          <button
            type="button"
            onClick={() => setMorePath(pathname)}
            className="flex flex-col items-center gap-1 px-1 py-2"
          >
            <Ellipsis
              className={cn("size-5", moreActive ? "text-primary" : "text-muted-foreground")}
              strokeWidth={moreActive ? 2.4 : 2}
            />
            <span
              className={cn(
                "text-[10px] font-semibold",
                moreActive ? "text-primary" : "text-muted-foreground",
              )}
            >
              More
            </span>
          </button>
        </div>
      </nav>

      {moreOpen ? (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/40"
            aria-label="Close menu"
            onClick={() => setMorePath(null)}
          />
          <div className="absolute inset-x-0 bottom-0 max-h-[85dvh] overflow-y-auto rounded-t-3xl bg-card px-3 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))] shadow-2xl">
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-border" />
            <div className="mb-2 flex items-center justify-between px-2">
              <SectionLabel>More</SectionLabel>
              <Button variant="ghost" size="icon-sm" onClick={() => setMorePath(null)}>
                <X className="size-4" />
                <span className="sr-only">Close</span>
              </Button>
            </div>
            <div className="flex flex-col">
              {MORE_NAV.map((item) => {
                const active = isNavActive(pathname, item.href);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMorePath(null)}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold",
                      active ? "bg-primary/10 text-primary" : "text-foreground",
                    )}
                  >
                    <Icon className="size-4" />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
