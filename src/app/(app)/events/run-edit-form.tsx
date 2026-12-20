"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { EventResult } from "@/lib/types";
import { EVENT_VERDICT_LABELS } from "@/lib/types";
import { updateEventResult } from "./results-actions";

const VERDICT_ITEMS: Record<string, string> = {
  unset: "Unrated",
  ...EVENT_VERDICT_LABELS,
};

export function RunEditForm({
  result,
  readOnly = false,
}: {
  result: EventResult;
  readOnly?: boolean;
}) {
  return (
    <form action={readOnly ? undefined : updateEventResult} className="flex flex-col gap-4">
      <input type="hidden" name="id" value={result.id} />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex flex-col gap-2">
          <Label htmlFor="actual-hours">Actual hours</Label>
          <Input
            id="actual-hours"
            name="actual_hours"
            type="number"
            step="0.1"
            min="0"
            defaultValue={result.actual_hours ?? ""}
            disabled={readOnly}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="knots-brought">Knots brought</Label>
          <Input
            id="knots-brought"
            name="knots_brought"
            type="number"
            min="0"
            defaultValue={result.knots_brought ?? ""}
            disabled={readOnly}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="knots-wasted">Knots wasted</Label>
          <Input
            id="knots-wasted"
            name="knots_wasted"
            type="number"
            min="0"
            defaultValue={result.knots_wasted ?? ""}
            disabled={readOnly}
          />
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="verdict">Verdict</Label>
        <Select
          name="verdict"
          items={VERDICT_ITEMS}
          defaultValue={result.verdict ?? "unset"}
          disabled={readOnly}
        >
          <SelectTrigger id="verdict" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="unset">Unrated</SelectItem>
            <SelectItem value="repeat">Repeat</SelectItem>
            <SelectItem value="repeat_with_changes">Repeat with changes</SelectItem>
            <SelectItem value="drop">Drop</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="verdict-note">Verdict note</Label>
        <Textarea
          id="verdict-note"
          name="verdict_note"
          rows={2}
          defaultValue={result.verdict_note ?? ""}
          disabled={readOnly}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="result-notes">Notes</Label>
        <Textarea
          id="result-notes"
          name="notes"
          rows={3}
          defaultValue={result.notes ?? ""}
          disabled={readOnly}
        />
      </div>
      {readOnly ? (
        <p className="text-xs text-muted-foreground">
          Preview only. Saving verdicts needs the live events page after the migration.
        </p>
      ) : (
        <Button type="submit" variant="outline" className="self-start">
          Save run
        </Button>
      )}
    </form>
  );
}
