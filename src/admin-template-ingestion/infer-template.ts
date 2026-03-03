import type { InferTemplateInput, InferTemplateOutput } from "./types.js";
import { normalizeFont } from "./font-policy.js";
import type { TemplateJson } from "../schemas/types.js";

const DEFAULT_SECTION_ORDER = ["header", "education", "experience", "skills", "languages"];

function mmOrDefault(value: number | undefined, fallback: number): number {
  if (!value || !Number.isFinite(value) || value <= 0) {
    return fallback;
  }
  return value;
}

export function inferTemplateSpec(input: InferTemplateInput): InferTemplateOutput {
  const warnings: string[] = [];
  const baseId = `${(input.adminHints.industry ?? "general").toLowerCase()}_${
    (input.adminHints.country ?? "global").toLowerCase()
  }_${(input.adminHints.pageSize ?? input.layoutProfile.pageSize ?? "a4").toLowerCase()}`;

  const normalized = normalizeFont(input.layoutProfile.defaultFont ?? "Liberation Serif");
  if (normalized.warning) {
    warnings.push(normalized.warning);
  }

  const templateSpec: TemplateJson = {
    id: baseId,
    meta: {
      country: input.adminHints.country ?? "FR",
      language: input.adminHints.language ?? "en",
      industry: input.adminHints.industry ?? "finance",
      roleFamily: ["General"],
      seniority: ["intern", "junior", "mid", "senior"],
      pageSize: input.adminHints.pageSize ?? input.layoutProfile.pageSize ?? "A4"
    },
    page: {
      width_mm: mmOrDefault(input.layoutProfile.widthMm, 210),
      height_mm: mmOrDefault(input.layoutProfile.heightMm, 297),
      margin_mm: {
        top: mmOrDefault(input.layoutProfile.marginsMm?.top, 15),
        bottom: mmOrDefault(input.layoutProfile.marginsMm?.bottom, 15),
        left: mmOrDefault(input.layoutProfile.marginsMm?.left, 15),
        right: mmOrDefault(input.layoutProfile.marginsMm?.right, 15)
      }
    },
    typography: {
      fontFamily: normalized.fontFamily,
      dateFormat: "MM/YYYY",
      locationFormat: "City, Country"
    },
    tiers: {
      Tier0: { fontSize: 10, lineSpacing: 1.05, paragraphSpacing: 2 },
      Tier1: { fontSize: 9.5, lineSpacing: 1, paragraphSpacing: 1 },
      Tier2: { fontSize: 9, lineSpacing: 1, paragraphSpacing: 0 }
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
    sectionOrder:
      input.skeleton.sectionOrder.length > 0
        ? input.skeleton.sectionOrder
        : DEFAULT_SECTION_ORDER
  };

  return {
    templateSpec,
    warnings,
    confidence: 0.8
  };
}
