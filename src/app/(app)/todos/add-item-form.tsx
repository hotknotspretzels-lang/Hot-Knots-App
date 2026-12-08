"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createTodoItem } from "./actions";
import { TodoDetailFields, type TodoPriorityChoice } from "./todo-detail-fields";

export function AddItemForm({ categoryId }: { categoryId: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState<TodoPriorityChoice>("none");
  const [notes, setNotes] = useState("");

  function clearDetails() {
    setDueDate("");
    setPriority("none");
    setNotes("");
  }

  return (
    <form
      ref={formRef}
      action={async (formData) => {
        await createTodoItem(formData);
        formRef.current?.reset();
        clearDetails();
        setDetailsOpen(false);
      }}
      className="flex flex-col gap-2"
    >
      <input type="hidden" name="category_id" value={categoryId} />
      <div className="flex gap-2">
        <Input
          name="title"
          required
          placeholder="Add an item"
          aria-label="New item"
          className="min-w-0 flex-1"
        />
        {detailsOpen ? null : (
          <Button type="submit" variant="outline">
            Add
          </Button>
        )}
      </div>
      {detailsOpen ? (
        <TodoDetailFields
          idPrefix={`add-${categoryId}`}
          dueDate={dueDate}
          priority={priority}
          notes={notes}
          onDueDateChange={setDueDate}
          onPriorityChange={setPriority}
          onNotesChange={setNotes}
        />
      ) : null}
      <button
        type="button"
        className="inline-flex min-h-11 items-center self-start rounded-md px-1 text-sm font-medium text-muted-foreground hover:text-foreground"
        onClick={() => {
          if (detailsOpen) {
            clearDetails();
            setDetailsOpen(false);
            return;
          }
          setDetailsOpen(true);
        }}
      >
        {detailsOpen ? "Remove details" : "Due date, priority, notes"}
      </button>
      {detailsOpen ? (
        <Button type="submit" variant="outline" className="w-full">
          Add
        </Button>
      ) : null}
    </form>
  );
}
