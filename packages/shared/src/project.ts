import { z } from "zod";
import { imageSchema, localizedTextSchema } from "./common";

export const projectStatuses = ["completed", "ongoing", "upcoming"] as const;
export const projectStatusSchema = z.enum(projectStatuses);
export type ProjectStatus = z.infer<typeof projectStatusSchema>;

export const projectTypes = ["residential", "commercial", "religious", "interior"] as const;
export const projectTypeSchema = z.enum(projectTypes);
export type ProjectType = z.infer<typeof projectTypeSchema>;

/** A completed, ongoing or upcoming project (agent.md §6.5, ProjectCard). */
export const projectSchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  name: localizedTextSchema,
  location: localizedTextSchema,
  status: projectStatusSchema,
  type: projectTypeSchema,
  /** Land size in katha. */
  landKatha: z.number().positive().nullable(),
  floors: z.number().int().positive().nullable(),
  image: imageSchema,
  featured: z.boolean(),
});
export type Project = z.infer<typeof projectSchema>;
