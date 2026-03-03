export type Tier = "Tier0" | "Tier1" | "Tier2";

export type EntryWithBullets = {
  organization?: string;
  title?: string;
  city?: string;
  dates?: string;
  bullets?: string[];
};

export type Blocks = {
  header?: {
    name?: string;
    city?: string;
    email?: string;
    phone?: string;
    links?: string[];
  };
  summary?: string;
  education?: EntryWithBullets[];
  experience?: EntryWithBullets[];
  projects?: EntryWithBullets[];
  leadership?: EntryWithBullets[];
  certifications?: string[];
  skills?: {
    groups?: Array<{ name?: string; items?: string[] }>;
  };
  languages?: string[];
  interests?: string[];
  customSections?: Array<{
    title?: string;
    items?: string[];
  }>;
};

export type TemplateMeta = {
  country: string;
  language: string;
  industry: string;
  roleFamily: string[];
  seniority: string[];
  pageSize: string;
};

export type TemplateJson = {
  id: string;
  meta: TemplateMeta;
  page: {
    width_mm: number;
    height_mm: number;
    margin_mm: {
      top: number;
      bottom: number;
      left: number;
      right: number;
    };
  };
  typography: {
    fontFamily: string;
    dateFormat: string;
    locationFormat: string;
  };
  tiers: Record<Tier, { fontSize: number; lineSpacing: number; paragraphSpacing: number }>;
  limits: {
    maxExperience: number;
    bulletsPerExperience: { min: number; max: number };
    bulletMaxChars: Record<Tier, number>;
    maxEducation: number;
    maxSkillsLines: number;
    allowSummary: boolean;
    allowInterests: boolean;
    allowProjects: boolean;
    allowLeadership: boolean;
    allowCertifications: boolean;
  };
  sectionOrder: string[];
};

export type AnalyzeTags = {
  inferredIndustry: string;
  roleFamily: string;
  seniority: string;
  outputLanguage: string;
  countryPreference: string;
};
