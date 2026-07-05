"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function PatientVolumeChart({
  data,
}: {
  data: { date: string; opd: number; ipd: number }[];
}) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        <defs>
          <linearGradient id="opdFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#0F4C75" stopOpacity={0.25} />
            <stop offset="95%" stopColor="#0F4C75" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="ipdFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#27AE60" stopOpacity={0.25} />
            <stop offset="95%" stopColor="#27AE60" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
        <XAxis
          dataKey="date"
          tick={{ fontSize: 11, fill: "#6B7280" }}
          interval={4}
          axisLine={{ stroke: "#E2E8F0" }}
          tickLine={false}
        />
        <YAxis tick={{ fontSize: 11, fill: "#6B7280" }} axisLine={false} tickLine={false} width={32} />
        <Tooltip
          contentStyle={{ borderRadius: 8, border: "1px solid #E2E8F0", fontSize: 12 }}
          labelStyle={{ fontWeight: 600, color: "#1A1A2E" }}
        />
        <Area
          type="monotone"
          dataKey="opd"
          name="OPD"
          stroke="#0F4C75"
          strokeWidth={2}
          fill="url(#opdFill)"
        />
        <Area
          type="monotone"
          dataKey="ipd"
          name="IPD"
          stroke="#27AE60"
          strokeWidth={2}
          fill="url(#ipdFill)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
