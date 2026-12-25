export type LayoutVariant =
  | "full-cinematic"
  | "vertical-editorial"
  | "asymmetric-left"
  | "asymmetric-right"
  | "gallery-spread";

export type MediaAspect = "16/9" | "4/5" | "4/3" | "1/1" | "21/9";

export type EnquiryProjectType =
  | "Branding"
  | "Website / Digital Product"
  | "Video Production"
  | "Social Media Campaign"
  | "Creative Strategy"
  | "Other";

export type EnquiryStatus = "new" | "reviewing" | "responded" | "archived";

export interface ProjectMedia {
  id: string;
  project_id: string;
  media_type: "image" | "video";
  url: string;
  alt_text: string;
  caption: string;
  aspect_ratio: MediaAspect;
  sort_order: number;
  created_at: string;
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  category: string;
  year: number;
  short_description: string;
  is_conceptual: boolean;
  featured: boolean;
  published: boolean;
  sort_order: number;
  layout_variant: LayoutVariant;
  cover_image: string;
  cover_alt: string;
  accent_label: string;
  intro: string;
  challenge: string;
  concept_direction: string;
  design_development: string;
  services: string[];
  deliverables: string[];
  seo_title: string | null;
  seo_description: string | null;
  media: ProjectMedia[];
  created_at: string;
  updated_at: string;
}

export interface ServiceItem {
  id: string;
  code: string;
  slug: string;
  title: string;
  short_title: string;
  summary: string;
  description: string;
  deliverables: string[];
  ideal_for: string;
  media_image: string;
  media_alt: string;
  accent_note: string;
  sort_order: number;
  published: boolean;
  updated_at: string;
}

export interface Enquiry {
  id: string;
  full_name: string;
  email: string;
  company: string;
  project_type: EnquiryProjectType;
  budget_range: string;
  timeline: string;
  description: string;
  reference_url: string | null;
  privacy_consent: boolean;
  status: EnquiryStatus;
  internal_notes: string;
  created_at: string;
  updated_at: string;
}

export interface SiteSettings {
  id: string;
  brand_name: string;
  tagline: string;
  hero_headline: string;
  hero_subcopy: string;
  manifesto_headline: string;
  studio_headline: string;
  contact_headline: string;
  contact_email: string;
  availability_label: string;
  updated_at: string;
}

export interface AdminUser {
  id: string;
  email: string;
  display_name: string;
  role: "owner" | "editor";
}

export type BackendMode = "supabase" | "local";

export interface StudioStore {
  projects: Project[];
  services: ServiceItem[];
  enquiries: Enquiry[];
  site_settings: SiteSettings;
}
