import { InfoButton } from "./InfoButton";

const TONE_CLASSES = {
  green: "border-l-green-bd bg-green-bg",
  yellow: "border-l-yellow-bd bg-yellow-bg",
  red: "border-l-red-bd bg-red-bg",
  accent: "border-l-accent bg-accent/10",
} as const;

export function AlertCallout({
  tone = "accent",
  title,
  body,
  info,
}: {
  tone?: keyof typeof TONE_CLASSES;
  title: string;
  body: string;
  info?: string;
}) {
  return (
    <div className={`border-l-[3px] rounded-lg p-3.5 text-[12.5px] leading-relaxed ${TONE_CLASSES[tone]}`}>
      <div className="flex items-start justify-between gap-2 mb-1">
        <div className="font-bold text-[11px] uppercase tracking-wide">{title}</div>
        {info && <InfoButton info={info} />}
      </div>
      <div className="text-text/90">{body}</div>
    </div>
  );
}
