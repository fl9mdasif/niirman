import type { Project, ProjectStatus, ProjectType } from "@niirman/shared";

// PLACEHOLDER DATA. Not real Niirman projects, locations or sizes.

const placeholder = (n: number, status: ProjectStatus, type: ProjectType): Project => ({
  id: `placeholder-project-${n}`,
  slug: `placeholder-project-${n}`,
  name: `Placeholder Project ${n}`,
  location: "Location to be confirmed",
  status,
  type,
  landKatha: null,
  floors: null,
  image: { src: "/placeholder.svg", alt: `Placeholder image for project ${n}` },
  featured: true,
  description: "Project description to be confirmed.",
  gallery: [],
});

export const mockProjects: Project[] = [
  placeholder(1, "completed", "residential"),
  placeholder(2, "ongoing", "commercial"),
  placeholder(3, "upcoming", "interior"),
];
