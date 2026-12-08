"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { Checkbox } from "@/components/ui/checkbox";
import { StatusPill, type StatusTone } from "@/components/status-pill";
import { cn } from "@/lib/utils";
import { TODO_PRIORITY_LABELS, type TodoItem, type TodoPriority } from "@/lib/types";
import { formatTodoDueDate, isTodoPriority, localDateKey, type DueDateTone } from "./todo-details";
import { setTodoItemDone } from "./actions";
import { EditTodoDialog } from "./edit-todo-dialog";

const PRIORITY_TONE: Record<TodoPriority, StatusTone> = {
  high: "danger",
  medium: "warning",
  low: "neutral",
};

const DUE_CLASS: Record<DueDateTone, string> = {
  overdue: "font-medium text-destructive",
  soon: "rounded-full bg-brand-gold/30 px-2 py-0.5 font-medium text-brand-ink",
  later: "text-muted-foreground",
};

function subscribeToToday() {
  return () => {};
}

function readLocalToday() {
  return localDateKey(new Date());
}

function readEmptyToday() {
  return "";
}

export function TodoItemRow({ item }: { item: TodoItem }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [checked, setChecked] = useState(false);
  const today = useSyncExternalStore(subscribeToToday, readLocalToday, readEmptyToday);
  const due = item.due_date ? formatTodoDueDate(item.due_date, today) : null;
  const priority = isTodoPriority(item.priority) ? item.priority : null;

  return (
    <div
      className={cn(
        "flex items-start gap-0.5 rounded-md pr-0.5 hover:bg-muted",
        checked && "opacity-60",
      )}
    >
      <form
        ref={formRef}
        className="min-w-0 flex-1"
        action={async (formData) => {
          await setTodoItemDone(formData);
          toast(`Completed "${item.title}"`, {
            action: {
              label: "Undo",
              onClick: () => {
                const undo = new FormData();
                undo.set("id", item.id);
                undo.set("is_done", "false");
                setChecked(false);
                void setTodoItemDone(undo);
              },
            },
          });
        }}
      >
        <input type="hidden" name="id" value={item.id} />
        <input type="hidden" name="is_done" value="true" />
        <label className="flex cursor-pointer items-start gap-3 px-2 py-1.5">
          <Checkbox
            className="mt-0.5"
            checked={checked}
            disabled={checked}
            onCheckedChange={() => {
              setChecked(true);
              formRef.current?.requestSubmit();
            }}
          />
          <span className="min-w-0 flex-1">
            <span className={cn("break-words", checked && "text-muted-foreground line-through")}>
              {item.title}
            </span>
            {priority || due ? (
              <span className="mt-1 flex flex-wrap items-center gap-1.5">
                {priority ? (
                  <StatusPill tone={PRIORITY_TONE[priority]}>
                    {TODO_PRIORITY_LABELS[priority]}
                  </StatusPill>
                ) : null}
                {due ? (
                  <span className={cn("inline-flex items-center text-xs", DUE_CLASS[due.tone])}>
                    {due.label}
                  </span>
                ) : null}
              </span>
            ) : null}
            {item.notes ? (
              <span className="mt-1 block text-xs leading-snug whitespace-pre-wrap break-words text-muted-foreground">
                {item.notes}
              </span>
            ) : null}
          </span>
        </label>
      </form>
      <EditTodoDialog item={item} />
    </div>
  );
}
