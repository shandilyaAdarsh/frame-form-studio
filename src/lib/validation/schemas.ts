import { z } from "zod";

export const PROJECT_TYPES = [
  "Branding",
  "Website / Digital Product",
  "Video Production",
  "Social Media Campaign",
  "Creative Strategy",
  "Other",
] as const;

export const BUDGET_RANGES = [
  "Under $10k",
  "$10k – $25k",
  "$25k – $50k",
  "$50k – $100k",
  "$100k+",
  "To be discussed",
] as const;

export const TIMELINES = [
  "Immediate (under 1 month)",
  "1 – 2 months",
  "2 – 4 months",
  "4+ months",
  "Exploratory / Flexible",
] as const;

export const LAYOUT_VARIANTS = [
  "full-cinematic",
  "vertical-editorial",
  "asymmetric-left",
  "asymmetric-right",
  "gallery-spread",
] as const;

export const MEDIA_ASPECTS = ["16/9", "4/5", "4/3", "1/1", "21/9"] as const;

export const ENQUIRY_STATUSES = [
  "new",
  "reviewing",
  "responded",
  "archived",
] as const;

export const enquirySchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(2, "Please enter your full name.")
    .max(120, "Name must be 120 characters or fewer."),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .max(180, "Email is too long."),
  company: z
    .string()
    .trim()
    .max(140, "Company name is too long.")
    .optional()
    .default(""),
  project_type: z.enum(PROJECT_TYPES, {
    message: "Please select a project type.",
  }),
  budget_range: z
    .string()
    .trim()
    .min(1, "Please select an estimated budget range.")
    .max(80),
  timeline: z
    .string()
    .trim()
    .min(1, "Please select an expected timeline.")
    .max(80),
  description: z
    .string()
    .trim()
    .min(20, "Please share at least 20 characters about what you are making.")
    .max(3000, "Description must be 3,000 characters or fewer."),
  reference_url: z
    .string()
    .trim()
    .optional()
    .default("")
    .refine(
      (val) => {
        if (!val) return true;
        try {
          const parsed = new URL(val);
          return parsed.protocol === "http:" || parsed.protocol === "https:";
        } catch {
          return false;
        }
      },
      { message: "Reference URL must start with http:// or https://" }
    ),
  privacy_consent: z.boolean().refine((v) => v === true, {
    message: "Please confirm privacy consent before submitting.",
  }),
  // Honeypot anti-spam field — must remain empty
  website_url: z.string().max(0, "Spam check triggered.").optional().default(""),
  // Timestamp rendered on the form to deter instant bots
  rendered_at: z.number().optional(),
});

export type EnquiryInput = z.infer<typeof enquirySchema>;

const safeMediaUrl = z
  .string()
  .trim()
  .min(1, "Media URL is required.")
  .refine(
    (val) => {
      if (val.startsWith("/")) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
      } catch {
        return false;
      }
    },
    { message: "Media URL must be a relative path or http(s) URL." }
  );

export const projectSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(90)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens."),
  title: z.string().trim().min(2).max(120),
  category: z.string().trim().min(2).max(100),
  year: z.coerce.number().int().min(2000).max(2100),
  short_description: z.string().trim().min(10).max(280),
  is_conceptual: z.boolean().default(true),
  featured: z.boolean().default(false),
  published: z.boolean().default(false),
  sort_order: z.coerce.number().int().min(0).max(999).default(0),
  layout_variant: z.enum(LAYOUT_VARIANTS).default("full-cinematic"),
  cover_image: safeMediaUrl,
  cover_alt: z.string().trim().min(4).max(220),
  accent_label: z.string().trim().min(2).max(40).default("CONCEPT STUDY"),
  intro: z.string().trim().min(10).max(1200),
  challenge: z.string().trim().min(10).max(1200),
  concept_direction: z.string().trim().min(10).max(1200),
  design_development: z.string().trim().min(10).max(1200),
  services: z.array(z.string().trim().min(1)).min(1),
  deliverables: z.array(z.string().trim().min(1)).min(1),
  seo_title: z.string().trim().max(120).nullable().optional(),
  seo_description: z.string().trim().max(240).nullable().optional(),
});

export const projectPatchSchema = projectSchema.partial();

export const projectMediaSchema = z.object({
  media_type: z.enum(["image", "video"]).default("image"),
  url: safeMediaUrl,
  alt_text: z.string().trim().min(3).max(220),
  caption: z.string().trim().max(240).optional().default(""),
  aspect_ratio: z.enum(MEDIA_ASPECTS).default("16/9"),
  sort_order: z.coerce.number().int().min(0).max(999).default(0),
});

export const servicePatchSchema = z.object({
  title: z.string().trim().min(2).max(120).optional(),
  short_title: z.string().trim().min(2).max(80).optional(),
  summary: z.string().trim().min(10).max(320).optional(),
  description: z.string().trim().min(10).max(1200).optional(),
  deliverables: z.array(z.string().trim().min(1)).optional(),
  ideal_for: z.string().trim().max(240).optional(),
  accent_note: z.string().trim().max(120).optional(),
  published: z.boolean().optional(),
  sort_order: z.coerce.number().int().min(0).max(99).optional(),
});

export const enquiryPatchSchema = z.object({
  status: z.enum(ENQUIRY_STATUSES).optional(),
  internal_notes: z.string().trim().max(2000).optional(),
});

export const siteSettingsPatchSchema = z.object({
  brand_name: z.string().trim().min(2).max(60).optional(),
  tagline: z.string().trim().min(2).max(120).optional(),
  hero_headline: z.string().trim().min(4).max(120).optional(),
  hero_subcopy: z.string().trim().min(10).max(260).optional(),
  manifesto_headline: z.string().trim().min(4).max(160).optional(),
  studio_headline: z.string().trim().min(4).max(140).optional(),
  contact_headline: z.string().trim().min(4).max(120).optional(),
  contact_email: z.string().trim().email().max(180).optional(),
  availability_label: z.string().trim().min(2).max(100).optional(),
});

export const adminLoginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});
