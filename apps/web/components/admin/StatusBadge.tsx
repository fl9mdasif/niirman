const tones = {
  neutral: "bg-cream/10 text-cream/75",
  info: "bg-[#78b8a4]/15 text-[#8fd0bc]",
  success: "bg-[#6fbf8b]/15 text-[#86d6a3]",
  danger: "bg-[#e07a7a]/15 text-[#ee9a9a]",
  warning: "bg-amber/15 text-amber",
} as const;

export type Tone = keyof typeof tones;

/** A small pill. The text always says the state, so colour is only reinforcement. */
export function StatusBadge({ tone = "neutral", children }: { tone?: Tone; children: React.ReactNode }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap ${tones[tone]}`}>
      {children}
    </span>
  );
}

export const orderStatusTone = { draft: "neutral", confirmed: "info", completed: "success", cancelled: "danger" } as const;
export const orderStatusLabel = { draft: "Draft", confirmed: "Confirmed", completed: "Completed", cancelled: "Cancelled" } as const;
