const TONE_CLASSES = {
  green: "bg-green-bg text-green-fg border border-green-bd",
  yellow: "bg-yellow-bg text-yellow-fg border border-yellow-bd",
  red: "bg-red-bg text-red-fg border border-red-bd",
  accent: "bg-accent/15 text-accent border border-accent/40",
  muted: "bg-white/5 text-muted border border-border",
} as const;

export type BadgeTone = keyof typeof TONE_CLASSES;

export function Badge({ tone = "muted", children }: { tone?: BadgeTone; children: React.ReactNode }) {
  return (
    <span
      className={`inline-block text-[10.5px] font-bold px-2 py-0.5 rounded-full tracking-wide whitespace-nowrap ${TONE_CLASSES[tone]}`}
    >
      {children}
    </span>
  );
}
