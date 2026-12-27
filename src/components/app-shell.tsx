"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NavLinks, APP_NAV, isNavActive } from "@/components/nav-links";
import { Button } from "@/components/ui/button";
import { BrandMark } from "@/components/brand-mark";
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

      <nav className="fixed inset-x-0 bottom-0 z-40 overflow-x-hidden border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden">
        <div className="grid grid-cols-6">
          {APP_NAV.map((item) => {
            const active = isNavActive(pathname, item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex min-h-12 min-w-0 flex-col items-center justify-center gap-0.5 px-0.5 py-1.5"
              >
                <Icon
                  className={cn("size-4 shrink-0", active ? "text-primary" : "text-muted-foreground")}
                  strokeWidth={active ? 2.4 : 2}
                />
                <span
                  className={cn(
                    "max-w-full text-[9px] font-semibold leading-none tracking-tight whitespace-nowrap",
                    active ? "text-primary" : "text-muted-foreground",
                  )}
                >
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
