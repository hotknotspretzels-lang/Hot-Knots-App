"use client";

import { useRouter, useSearchParams } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const SORT_LABELS: Record<string, string> = {
  date: "Date",
  net_hr: "Net / hr",
};

export function PastRunsSort({ basePath }: { basePath: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sort = searchParams.get("runSort") ?? "date";

  function setSort(value: string | null) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", "runs");
    if (!value || value === "date") params.delete("runSort");
    else params.set("runSort", value);
    router.push(`${basePath}?${params.toString()}`);
  }

  return (
    <Select items={SORT_LABELS} value={sort} onValueChange={setSort}>
      <SelectTrigger className="w-36">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {Object.entries(SORT_LABELS).map(([value, label]) => (
          <SelectItem key={value} value={value}>
            {label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
