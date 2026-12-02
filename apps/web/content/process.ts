export type Step = {
  slug: string;
  icon: "pencil" | "clipboard" | "hammer" | "search";
  title: string;
  body: string;
};

/** Design → Plan → Build → Supervise (agent.md §6.6). */
export const steps: Step[] = [
  {
    slug: "design",
    icon: "pencil",
    title: "Design",
    body: "We draw the plan around your land, budget and the way your family lives.",
  },
  {
    slug: "plan",
    icon: "clipboard",
    title: "Plan",
    body: "Structure, materials and cost are settled before anyone breaks ground.",
  },
  {
    slug: "build",
    icon: "hammer",
    title: "Build",
    body: "Work runs to the drawing, with materials delivered from our own market.",
  },
  {
    slug: "supervise",
    icon: "search",
    title: "Supervise",
    body: "On-site measurement, structure checks and oversight of every cement and roof casting.",
  },
];
