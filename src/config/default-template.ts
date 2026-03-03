import type { TemplateJson } from "../schemas/types.js";

export const defaultTemplateJson: TemplateJson = {
  id: "finance_fr_a4",
  meta: {
    country: "FR",
    language: "en",
    industry: "finance",
    roleFamily: ["General"],
    seniority: ["intern", "junior", "mid", "senior"],
    pageSize: "A4"
  },
  page: {
    width_mm: 210,
    height_mm: 297,
    margin_mm: {
      top: 15,
      bottom: 15,
      left: 15,
      right: 15
    }
  },
  typography: {
    fontFamily: "Liberation Serif",
    dateFormat: "MM/YYYY",
    locationFormat: "City, Country"
  },
  tiers: {
    Tier0: { fontSize: 10, lineSpacing: 1.05, paragraphSpacing: 2 },
    Tier1: { fontSize: 9.5, lineSpacing: 1.0, paragraphSpacing: 1 },
    Tier2: { fontSize: 9, lineSpacing: 1.0, paragraphSpacing: 0 }
  },
  limits: {
    maxExperience: 4,
    bulletsPerExperience: { min: 3, max: 4 },
    bulletMaxChars: {
      Tier0: 130,
      Tier1: 120,
      Tier2: 110
    },
    maxEducation: 2,
    maxSkillsLines: 2,
    allowSummary: false,
    allowInterests: false,
    allowProjects: false,
    allowLeadership: false,
    allowCertifications: true
  },
  sectionOrder: ["header", "education", "experience", "skills", "languages"]
};

export const defaultLayoutProfile = {
  pageSize: "A4",
  margins: { top: 15, bottom: 15, left: 15, right: 15 },
  defaultFont: "Liberation Serif",
  paragraphSpacing: 2
};

export const defaultSkeleton = {
  sectionOrder: ["header", "education", "experience", "skills", "languages"]
};
