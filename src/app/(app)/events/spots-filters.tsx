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
  net_hr: "Net / hr",
  verdict: "Verdict",
  type: "Event type",
};

const VERDICT_LABELS: Record<string, string> = {
  all: "All verdicts",
  repeat: "Repeat",
  repeat_with_changes: "Repeat with changes",
  drop: "Drop",
};

const TYPE_LABELS: Record<string, string> = {
  all: "All types",
  corporate: "Corporate",
  festival: "Festival",
  street_lot: "Street / Lot",
  catering: "Catering",
  private: "Private",
};

export function SpotsFilters({ basePath }: { basePath: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sort = searchParams.get("sort") ?? "net_hr";
  const verdict = searchParams.get("verdict") ?? "all";
  const type = searchParams.get("type") ?? "all";

  function setParam(key: string, value: string | null) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", "spots");
    if (!value || value === "all") params.delete(key);
    else params.set(key, value);
    router.push(`${basePath}?${params.toString()}`);
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Select items={SORT_LABELS} value={sort} onValueChange={(v) => setParam("sort", v ?? "net_hr")}>
        <SelectTrigger className="w-[9.5rem]">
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
      <Select
        items={VERDICT_LABELS}
        value={verdict}
        onValueChange={(v) => setParam("verdict", v ?? "all")}
      >
        <SelectTrigger className="w-[11.5rem]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {Object.entries(VERDICT_LABELS).map(([value, label]) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select items={TYPE_LABELS} value={type} onValueChange={(v) => setParam("type", v ?? "all")}>
        <SelectTrigger className="w-[9.5rem]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {Object.entries(TYPE_LABELS).map(([value, label]) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
