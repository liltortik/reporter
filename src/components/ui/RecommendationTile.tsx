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
}: {
  tone?: keyof typeof TONE_CLASSES;
  heading: string;
  body: string;
}) {
  return (
    <div className={`bg-panel2 border border-border border-t-[3px] rounded-lg p-3.5 ${TONE_CLASSES[tone]}`}>
      <div className="font-semibold text-[13px] mb-1.5">{heading}</div>
      <div className="text-[12px] text-muted leading-relaxed">{body}</div>
    </div>
  );
}
