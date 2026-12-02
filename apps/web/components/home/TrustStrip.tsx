import { BadgeCheck, Clock, Coins, Headset, Users } from "lucide-react";
import { Reveal } from "./Reveal";

const items = [
  { label: "Premium Quality", Icon: BadgeCheck },
  { label: "Expert Design Team", Icon: Users },
  { label: "On-Time Delivery", Icon: Clock },
  { label: "Competitive Price", Icon: Coins },
  { label: "Dedicated Support", Icon: Headset },
] as const;

/** Five short reasons to trust Niirman, in one glass panel (agent.md §6.1). */
export function TrustStrip() {
  return (
    <section aria-label="Why build with Niirman" className="mx-auto max-w-7xl px-5 py-12 md:px-9 md:py-16">
      <Reveal
        mode="stagger"
        as="ul"
        // Flex rather than a grid: with five items a grid leaves an empty, lighter cell in the
        // last row at some widths, while flex lets that row's items grow to fill it.
        className="flex flex-wrap gap-px overflow-hidden rounded-3xl border border-cream/10 bg-cream/10"
      >
        {items.map(({ label, Icon }) => (
          <li
            key={label}
            className="flex min-w-[calc(50%-1px)] flex-1 flex-col items-center gap-2.5 bg-ink px-4 py-6 text-center sm:min-w-[calc(33.333%-1px)] lg:min-w-0"
          >
            <Icon aria-hidden="true" className="size-6 text-amber" strokeWidth={1.5} />
            <p className="font-body text-sm font-medium text-cream sm:text-base">{label}</p>
          </li>
        ))}
      </Reveal>
    </section>
  );
}
