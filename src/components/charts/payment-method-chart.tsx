"use client";

import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { formatKES } from "@/lib/utils";

const COLORS = ["#27AE60", "#0F4C75", "#F39C12", "#E74C3C"];

export function PaymentMethodChart({ data }: { data: { method: string; value: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="method"
          innerRadius={60}
          outerRadius={95}
          paddingAngle={2}
        >
          {data.map((entry, index) => (
            <Cell key={entry.method} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{ borderRadius: 8, border: "1px solid #E2E8F0", fontSize: 12 }}
          formatter={(value) => formatKES(Number(value))}
        />
        <Legend
          verticalAlign="bottom"
          height={36}
          formatter={(value: string) => <span className="text-xs text-namo-neutral-mid">{value}</span>}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
