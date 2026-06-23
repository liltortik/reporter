import { Badge, type BadgeTone } from "./Badge";
import { InfoButton } from "./InfoButton";
import { Sparkline } from "./Sparkline";

export interface KpiCardProps {
  label: string;
  value: string | null; // pre-formatted; null means not available via API
  deltaLabel?: string;
  tone?: BadgeTone;
  sparklineData?: number[];
  unavailableNote?: string;
  info?: string;
}

export function KpiCard({ label, value, deltaLabel, tone = "muted", sparklineData, unavailableNote, info }: KpiCardProps) {
  return (
    <div className={`bg-panel border border-border rounded-xl p-[18px] ${value === null ? "opacity-45" : ""}`}>
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="text-[12px] text-muted uppercase tracking-wide">{label}</div>
        {info && <InfoButton info={info} />}
      </div>
      {value === null ? (
        <div className="text-[13px] text-muted">{unavailableNote ?? "Not available via API"}</div>
      ) : (
        <>
          <div className="flex items-end justify-between gap-2">
            <div className="text-[26px] font-bold leading-none">{value}</div>
            {sparklineData && sparklineData.length > 1 && <Sparkline data={sparklineData} />}
          </div>
          {deltaLabel && (
            <div className="mt-2">
              <Badge tone={tone}>{deltaLabel}</Badge>
            </div>
          )}
        </>
      )}
    </div>
  );
}
