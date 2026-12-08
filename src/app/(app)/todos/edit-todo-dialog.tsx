"use client";

import { useState, useTransition } from "react";
import { PencilIcon } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { TodoItem } from "@/lib/types";
import { isTodoPriority } from "./todo-details";
import { TodoDetailFields, type TodoPriorityChoice } from "./todo-detail-fields";
import { updateTodoItem } from "./actions";

function priorityChoice(priority: TodoItem["priority"]): TodoPriorityChoice {
  return isTodoPriority(priority) ? priority : "none";
}

export function EditTodoDialog({ item }: { item: TodoItem }) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const [title, setTitle] = useState(item.title);
  const [dueDate, setDueDate] = useState(item.due_date?.slice(0, 10) ?? "");
  const [priority, setPriority] = useState<TodoPriorityChoice>(priorityChoice(item.priority));
  const [notes, setNotes] = useState(item.notes ?? "");
  const titleId = `edit-${item.id}-title`;

  function loadFromItem() {
    setTitle(item.title);
    setDueDate(item.due_date?.slice(0, 10) ?? "");
    setPriority(priorityChoice(item.priority));
    setNotes(item.notes ?? "");
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next) loadFromItem();
        setOpen(next);
      }}
    >
      <DialogTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="mt-1 shrink-0"
            aria-label={`Edit ${item.title}`}
          >
            <PencilIcon />
          </Button>
        }
      />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit to-do</DialogTitle>
        </DialogHeader>
        <form
          action={(formData) => {
            startTransition(async () => {
              await updateTodoItem(formData);
              setOpen(false);
            });
          }}
          className="flex flex-col gap-4"
        >
          <input type="hidden" name="id" value={item.id} />
          <div className="flex flex-col gap-2">
            <Label htmlFor={titleId}>Title</Label>
            <Input
              id={titleId}
              name="title"
              required
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
          </div>
          <TodoDetailFields
            idPrefix={`edit-${item.id}`}
            dueDate={dueDate}
            priority={priority}
            notes={notes}
            onDueDateChange={setDueDate}
            onPriorityChange={setPriority}
            onNotesChange={setNotes}
          />
          <DialogFooter className="bg-popover sm:justify-end">
            <Button type="submit" disabled={pending} className="w-full sm:w-auto">
              {pending ? "Saving…" : "Save"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
