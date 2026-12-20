"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function useChartSize() {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 320, height: 240 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const measure = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setSize({ width: Math.floor(rect.width), height: Math.floor(rect.height) });
      }
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return { ref, size };
}

function ChartPlot({ children }: { children: ReactNode }) {
  const { ref, size } = useChartSize();
  return (
    <div ref={ref} className="h-full w-full min-w-0">
      <ResponsiveContainer width={size.width} height={size.height}>
        {children}
      </ResponsiveContainer>
    </div>
  );
}

const COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
];

export function BarStat({
  title,
  data,
  dataKey = "value",
  labelKey = "label",
  format = "currency",
  tooltipLabel = format === "currency" ? "Sales" : "Qty",
}: {
  title: string;
  data: { label: string; value: number }[];
  dataKey?: string;
  labelKey?: string;
  format?: "currency" | "number";
  tooltipLabel?: string;
}) {
  const formatValue = (value: number) =>
    format === "currency" ? `$${value.toFixed(2)}` : value.toFixed(2);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-[11px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="h-64">
        <ChartPlot>
          <BarChart data={data}>
            <CartesianGrid stroke="var(--border)" vertical={false} />
            <XAxis
              dataKey={labelKey}
              tick={{ fontSize: 12 }}
              interval={0}
              angle={-20}
              textAnchor="end"
              height={50}
            />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip
              formatter={(value) => [formatValue(Number(value)), tooltipLabel]}
            />
            <Bar dataKey={dataKey} fill="var(--chart-1)" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ChartPlot>
      </CardContent>
    </Card>
  );
}

export function LineStat({
  title,
  data,
  lines,
}: {
  title: string;
  data: Record<string, string | number | null>[];
  lines: { key: string; label: string; color?: string }[];
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-[11px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="h-64">
        <ChartPlot>
          <LineChart data={data}>
            <CartesianGrid stroke="var(--border)" vertical={false} />
            <XAxis dataKey="label" tick={{ fontSize: 11 }} />
            <YAxis yAxisId="left" tick={{ fontSize: 12 }} />
            {lines.length > 1 ? (
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12 }} />
            ) : null}
            <Tooltip />
            <Legend />
            {lines.map((line, index) => (
              <Line
                key={line.key}
                yAxisId={index === 0 ? "left" : "right"}
                type="monotone"
                dataKey={line.key}
                name={line.label}
                stroke={line.color ?? COLORS[index % COLORS.length]}
                strokeWidth={2.4}
                dot={{ r: 3 }}
              />
            ))}
          </LineChart>
        </ChartPlot>
      </CardContent>
    </Card>
  );
}

export function PieStat({
  title,
  data,
}: {
  title: string;
  data: { label: string; value: number }[];
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-[11px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="h-64">
        <ChartPlot>
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="label"
              cx="50%"
              cy="50%"
              outerRadius={80}
              label={(entry: { name?: string; value?: number }) =>
                `${entry.name}: $${(entry.value ?? 0).toFixed(0)}`
              }
            >
              {data.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip formatter={(value) => `$${Number(value).toFixed(2)}`} />
          </PieChart>
        </ChartPlot>
      </CardContent>
    </Card>
  );
}
