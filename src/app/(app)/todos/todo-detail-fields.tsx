"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { TODO_PRIORITY_LABELS, type TodoPriority } from "@/lib/types";

export type TodoPriorityChoice = "none" | TodoPriority;

const PRIORITY_OPTIONS: Record<TodoPriorityChoice, string> = {
  none: "None",
  high: TODO_PRIORITY_LABELS.high,
  medium: TODO_PRIORITY_LABELS.medium,
  low: TODO_PRIORITY_LABELS.low,
};

function Field({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  );
}

export function TodoDetailFields({
  idPrefix,
  dueDate,
  priority,
  notes,
  onDueDateChange,
  onPriorityChange,
  onNotesChange,
}: {
  idPrefix: string;
  dueDate: string;
  priority: TodoPriorityChoice;
  notes: string;
  onDueDateChange: (value: string) => void;
  onPriorityChange: (value: TodoPriorityChoice) => void;
  onNotesChange: (value: string) => void;
}) {
  const dueId = `${idPrefix}-due`;
  const priorityId = `${idPrefix}-priority`;
  const notesId = `${idPrefix}-notes`;

  return (
    <div className="flex flex-col gap-3">
      <Field id={dueId} label="Due date">
        <Input
          id={dueId}
          name="due_date"
          type="date"
          value={dueDate}
          onChange={(event) => onDueDateChange(event.target.value)}
        />
        {dueDate ? (
          <Button
            type="button"
            variant="ghost"
            className="self-start"
            onClick={() => onDueDateChange("")}
          >
            Clear date
          </Button>
        ) : null}
      </Field>
      <Field id={priorityId} label="Priority">
        <input type="hidden" name="priority" value={priority === "none" ? "" : priority} />
        <Select
          items={PRIORITY_OPTIONS}
          value={priority}
          onValueChange={(value) => {
            if (value === "none" || value === "high" || value === "medium" || value === "low") {
              onPriorityChange(value);
            }
          }}
        >
          <SelectTrigger id={priorityId} className="w-full text-base md:text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">None</SelectItem>
            <SelectItem value="high">High</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="low">Low</SelectItem>
          </SelectContent>
        </Select>
      </Field>
      <Field id={notesId} label="Notes">
        <Textarea
          id={notesId}
          name="notes"
          rows={3}
          value={notes}
          placeholder="Optional"
          onChange={(event) => onNotesChange(event.target.value)}
        />
      </Field>
    </div>
  );
}
