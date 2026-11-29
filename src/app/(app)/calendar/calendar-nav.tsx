"use client";

import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CalendarNav({
  monthLabel,
  year,
  monthIndex,
}: {
  monthLabel: string;
  year: number;
  monthIndex: number;
}) {
  const router = useRouter();

  function go(offset: number) {
    const d = new Date(year, monthIndex - 1 + offset, 1);
    const m = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    router.push(`/calendar?month=${m}`);
  }

  function goToday() {
    const now = new Date();
    const m = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    router.push(`/calendar?month=${m}`);
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="outline" size="icon-sm" onClick={() => go(-1)} aria-label="Previous month">
        <ChevronLeft />
      </Button>
      <Button variant="outline" size="sm" onClick={goToday}>
        Today
      </Button>
      <Button variant="outline" size="icon-sm" onClick={() => go(1)} aria-label="Next month">
        <ChevronRight />
      </Button>
      <span className="text-sm font-bold tracking-tight">{monthLabel}</span>
    </div>
  );
}
