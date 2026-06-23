"use client";

import { ResponsiveContainer, ComposedChart, Bar, Line, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

export function TrendChart({
  data,
  resultLabel,
  animated = true,
}: {
  data: { date: string; spend: number; result: number }[];
  resultLabel: string;
  // Disable Recharts entry animation when the chart is captured for PDF export,
  // otherwise html2canvas may snapshot a mid-animation (blank/partial) frame.
  animated?: boolean;
}) {
  if (data.length === 0) {
    return <div className="text-muted text-sm py-16 text-center">No daily data synced for this range yet.</div>;
  }
  return (
    <ResponsiveContainer width="100%" height={220}>
      <ComposedChart data={data}>
        <CartesianGrid stroke="#2b3038" strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="date" tick={{ fill: "#9aa0a8", fontSize: 11 }} axisLine={{ stroke: "#2b3038" }} tickLine={false} minTickGap={20} />
        <YAxis yAxisId="left" tick={{ fill: "#9aa0a8", fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis yAxisId="right" orientation="right" tick={{ fill: "#9aa0a8", fontSize: 11 }} axisLine={false} tickLine={false} />
        <Tooltip contentStyle={{ background: "#1a1d23", border: "1px solid #2b3038", borderRadius: 8, fontSize: 12 }} />
        <Bar yAxisId="left" dataKey="spend" name="Spend" fill="#7c9cff" radius={[3, 3, 0, 0]} isAnimationActive={animated} />
        <Line yAxisId="right" type="monotone" dataKey="result" name={resultLabel} stroke="#b67cff" strokeWidth={2} dot={false} isAnimationActive={animated} />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
