"use client";

import { useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import type { Checklist, ChecklistItem } from "@/lib/types";
import { cn } from "@/lib/utils";
import { BackLink, PageHeader } from "@/components/page-header";
import { EditList } from "./edit-list";
import { RunList } from "./run-list";

export function ChecklistDetail({
  checklist,
  items,
  initialMode,
}: {
  checklist: Checklist;
  items: ChecklistItem[];
  initialMode: "run" | "edit";
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [mode, setMode] = useState(initialMode);
  const [, startMode] = useTransition();

  function showMode(next: "run" | "edit") {
    setMode(next);
    const href = next === "edit" ? `${pathname}?mode=edit` : pathname;
    startMode(() => {
      router.replace(href, { scroll: false });
    });
  }

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-4">
      <PageHeader
        eyebrow={<BackLink href="/checklists">Checklists</BackLink>}
        title={<span className="break-words">{checklist.name}</span>}
        description={
          mode === "run"
            ? "Check items off as you go. Uncheck all when the next event starts."
            : "Add items, rename the list, or change the order."
        }
      />

      <div className="grid grid-cols-2 rounded-full bg-muted p-1">
        <button
          type="button"
          aria-pressed={mode === "run"}
          className={cn(
            "rounded-full py-2.5 text-sm font-semibold",
            mode === "run" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground",
          )}
          onClick={() => showMode("run")}
        >
          Run
        </button>
        <button
          type="button"
          aria-pressed={mode === "edit"}
          className={cn(
            "rounded-full py-2.5 text-sm font-semibold",
            mode === "edit" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground",
          )}
          onClick={() => showMode("edit")}
        >
          Edit
        </button>
      </div>

      {mode === "run" ? (
        <RunList checklistId={checklist.id} items={items} onEdit={() => showMode("edit")} />
      ) : (
        <EditList checklist={checklist} items={items} />
      )}
    </div>
  );
}
