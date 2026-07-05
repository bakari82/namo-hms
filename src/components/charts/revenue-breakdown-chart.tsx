"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatKES } from "@/lib/utils";

export function RevenueBreakdownChart({
  data,
}: {
  data: { category: string; amount: number }[];
}) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
        <XAxis
          dataKey="category"
          tick={{ fontSize: 11, fill: "#6B7280" }}
          axisLine={{ stroke: "#E2E8F0" }}
          tickLine={false}
        />
        <YAxis
          tick={{ fontSize: 11, fill: "#6B7280" }}
          axisLine={false}
          tickLine={false}
          width={56}
          tickFormatter={(value: number) => `${(value / 1000).toFixed(0)}k`}
        />
        <Tooltip
          contentStyle={{ borderRadius: 8, border: "1px solid #E2E8F0", fontSize: 12 }}
          labelStyle={{ fontWeight: 600, color: "#1A1A2E" }}
          formatter={(value) => formatKES(Number(value))}
        />
        <Bar dataKey="amount" name="Revenue" fill="#1B6CA8" radius={[6, 6, 0, 0]} maxBarSize={56} />
      </BarChart>
    </ResponsiveContainer>
  );
}
