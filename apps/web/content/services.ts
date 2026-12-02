export type Service = {
  slug: string;
  /** A lucide icon name, resolved in ServicesGrid. */
  icon: "drafting" | "box" | "ruler" | "hard-hat" | "sofa" | "plug";
  name: string;
  summary: string;
};

/** The six services from agent.md §6.4. Summaries are ours to reword; the list comes from the client. */
export const services: Service[] = [
  {
    slug: "architectural-design",
    icon: "drafting",
    name: "Architectural Design",
    summary: "Plans that fit your land, light and family",
  },
  {
    slug: "3d-visualization",
    icon: "box",
    name: "3D Visualization",
    summary: "See the finished building before it is built",
  },
  {
    slug: "structural-design",
    icon: "ruler",
    name: "Structural Design",
    summary: "Safe, economical structures, properly calculated",
  },
  {
    slug: "construction-supervision",
    icon: "hard-hat",
    name: "Construction Supervision",
    summary: "On-site measurement, structure checks and casting oversight",
  },
  {
    slug: "interior-design",
    icon: "sofa",
    name: "Interior Design",
    summary: "Rooms finished to live in, not just to look at",
  },
  {
    slug: "electrical-plumbing",
    icon: "plug",
    name: "Electrical & Plumbing",
    summary: "Wiring and pipework planned with the drawings",
  },
];
