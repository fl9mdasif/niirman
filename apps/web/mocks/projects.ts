import type { Project, ProjectStatus, ProjectType } from "@niirman/shared";

// PLACEHOLDER DATA. Not real Niirman projects, locations or sizes.

/** Bangla digits, so placeholder names read naturally on /bn. */
const bnDigits = (n: number) => new Intl.NumberFormat("bn-BD", { useGrouping: false }).format(n);

const placeholder = (n: number, status: ProjectStatus, type: ProjectType): Project => ({
  id: `placeholder-project-${n}`,
  slug: `placeholder-project-${n}`,
  name: { en: `Placeholder Project ${n}`, bn: `নমুনা প্রকল্প ${bnDigits(n)}` },
  location: { en: "Location to be confirmed", bn: "অবস্থান পরে জানানো হবে" },
  status,
  type,
  landKatha: null,
  floors: null,
  image: { src: "/placeholder.svg", alt: { en: `Placeholder image for project ${n}`, bn: `প্রকল্প ${bnDigits(n)}-এর নমুনা ছবি` } },
  featured: true,
});

export const mockProjects: Project[] = [
  placeholder(1, "completed", "residential"),
  placeholder(2, "ongoing", "commercial"),
  placeholder(3, "upcoming", "interior"),
];
