import { z } from "zod";

export const locales = ["en", "bn"] as const;
export type Locale = (typeof locales)[number];

/** Text shown to users, in both site languages. */
export const localizedTextSchema = z.object({
  en: z.string().min(1),
  bn: z.string().min(1),
});
export type LocalizedText = z.infer<typeof localizedTextSchema>;

/** Bangladesh mobile number: 01[3-9] plus 8 digits, optionally prefixed with +88 or 88. */
export const bdPhoneSchema = z
  .string()
  .trim()
  .transform((value) => value.replace(/[\s-]/g, ""))
  .pipe(z.string().regex(/^(?:\+?88)?01[3-9]\d{8}$/, "Enter a valid Bangladesh mobile number"));

export const imageSchema = z.object({
  src: z.string().min(1),
  alt: localizedTextSchema,
});
export type Image = z.infer<typeof imageSchema>;
