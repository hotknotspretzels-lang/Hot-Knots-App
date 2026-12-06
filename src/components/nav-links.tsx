"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  CalendarDays,
  ChartColumn,
  ChartLine,
  ClipboardCheck,
  Inbox,
  ListChecks,
  Mail,
  Package,
  Receipt,
  Share2,
  Tent,
  Users,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { SectionLabel } from "@/components/section-label";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

export const PRIMARY_NAV: NavItem[] = [
  { href: "/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/sales", label: "Sales", icon: ChartColumn },
  { href: "/prep", label: "Prep", icon: UtensilsCrossed },
  { href: "/events", label: "Events", icon: Tent },
];

export const MORE_NAV: NavItem[] = [
  { href: "/todos", label: "To-Do", icon: ListChecks },
  { href: "/checklists", label: "Checklists", icon: ClipboardCheck },
  { href: "/contacts", label: "Contacts", icon: Users },
  { href: "/inquiries", label: "Inquiries", icon: Inbox },
  { href: "/inventory", label: "Inventory", icon: Package },
  { href: "/cookbook", label: "Cookbook", icon: BookOpen },
  { href: "/costs", label: "Costs", icon: Receipt },
  { href: "/analytics", label: "Analytics", icon: ChartLine },
  { href: "/social", label: "Social", icon: Share2 },
  { href: "/email", label: "Email", icon: Mail },
];

export function isNavActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function Item({
  item,
  active,
  onNavigate,
}: {
  item: NavItem;
  active: boolean;
  onNavigate?: () => void;
}) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      className={cn(
        "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors",
        active
          ? "bg-primary/10 text-primary"
          : "text-muted-foreground hover:bg-muted hover:text-foreground",
      )}
    >
      <Icon className="size-4 shrink-0" strokeWidth={active ? 2.4 : 2} />
      {item.label}
    </Link>
  );
}

export function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-1">
      <SectionLabel className="px-3 pb-1">Daily</SectionLabel>
      {PRIMARY_NAV.map((item) => (
        <Item
          key={item.href}
          item={item}
          active={isNavActive(pathname, item.href)}
          onNavigate={onNavigate}
        />
      ))}
      <SectionLabel className="px-3 pt-4 pb-1">Operations</SectionLabel>
      {MORE_NAV.map((item) => (
        <Item
          key={item.href}
          item={item}
          active={isNavActive(pathname, item.href)}
          onNavigate={onNavigate}
        />
      ))}
    </nav>
  );
}
