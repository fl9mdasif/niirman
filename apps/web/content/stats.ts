export type Stat = {
  slug: string;
  value: number;
  /** Shown straight after the number, for example "+" or "%". */
  suffix?: string;
  label: string;
};

// PLACEHOLDER FIGURES. Replace with the client's real numbers before launch (agent.md §6.7).
export const stats: Stat[] = [
  { slug: "projects", value: 3100, suffix: "+", label: "Projects Completed" },
  { slug: "years", value: 12, suffix: "+", label: "Years Experience" },
  { slug: "clients", value: 280, suffix: "+", label: "Happy Clients" },
  { slug: "districts", value: 22, suffix: "+", label: "Districts Served" },
];
