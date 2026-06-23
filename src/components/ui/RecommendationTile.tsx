import { InfoButton } from "./InfoButton";

const TONE_CLASSES = {
  green: "border-t-green-bd",
  yellow: "border-t-yellow-bd",
  red: "border-t-red-bd",
  accent: "border-t-accent",
} as const;

export function RecommendationTile({
  tone = "accent",
  heading,
  body,
  info,
}: {
  tone?: keyof typeof TONE_CLASSES;
  heading: string;
  body: string;
  info?: string;
}) {
  return (
    <div className={`bg-panel2 border border-border border-t-[3px] rounded-lg p-3.5 ${TONE_CLASSES[tone]}`}>
      <div className="flex items-start justify-between gap-2 mb-1.5">
        <div className="font-semibold text-[13px]">{heading}</div>
        {info && <InfoButton info={info} />}
      </div>
      <div className="text-[12px] text-muted leading-relaxed">{body}</div>
    </div>
  );
}
