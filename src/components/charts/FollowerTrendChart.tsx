"use client";

import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

export function FollowerTrendChart({
  data,
  animated = true,
}: {
  data: { date: string; followers: number }[];
  animated?: boolean;
}) {
  if (data.length === 0) {
    return <div className="text-muted text-sm py-16 text-center">No follower snapshots in this range yet.</div>;
  }
  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={data}>
        <CartesianGrid stroke="#2b3038" strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="date" tick={{ fill: "#9aa0a8", fontSize: 11 }} axisLine={{ stroke: "#2b3038" }} tickLine={false} minTickGap={20} />
        <YAxis tick={{ fill: "#9aa0a8", fontSize: 11 }} axisLine={false} tickLine={false} domain={["dataMin", "dataMax"]} width={56} />
        <Tooltip contentStyle={{ background: "#1a1d23", border: "1px solid #2b3038", borderRadius: 8, fontSize: 12 }} />
        <Line type="monotone" dataKey="followers" name="Followers" stroke="#b67cff" strokeWidth={2} dot={{ r: 2, fill: "#b67cff" }} isAnimationActive={animated} />
      </LineChart>
    </ResponsiveContainer>
  );
}
