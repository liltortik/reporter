"use client";

import { useState } from "react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

const METRICS = [
  { key: "spend", label: "Spend" },
  { key: "reach", label: "Reach" },
  { key: "pageEngagement", label: "Page Eng." },
] as const;

type MetricKey = (typeof METRICS)[number]["key"];

export function CampaignBarChart({
  data,
  animated = true,
}: {
  data: { name: string; spend: number; reach: number; pageEngagement: number }[];
  animated?: boolean;
}) {
  const [metric, setMetric] = useState<MetricKey>("spend");

  if (data.length === 0) {
    return <div className="text-muted text-sm py-16 text-center">No campaign data synced for this range yet.</div>;
  }

  return (
    <div>
      <div className="flex gap-1.5 mb-3">
        {METRICS.map((m) => (
          <button
            key={m.key}
            onClick={() => setMetric(m.key)}
            className={`text-[11px] rounded-md px-2.5 py-1 border ${
              metric === m.key ? "bg-accent2 text-[#0d0f12] border-accent2" : "bg-panel2 text-muted border-border"
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} layout="vertical" margin={{ left: 12 }}>
          <CartesianGrid stroke="#2b3038" strokeDasharray="3 3" horizontal={false} />
          <XAxis type="number" tick={{ fill: "#9aa0a8", fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis type="category" dataKey="name" width={140} tick={{ fill: "#9aa0a8", fontSize: 11 }} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={{ background: "#1a1d23", border: "1px solid #2b3038", borderRadius: 8, fontSize: 12 }} />
          <Bar dataKey={metric} fill="#7c9cff" radius={[0, 3, 3, 0]} isAnimationActive={animated} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
