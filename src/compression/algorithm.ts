import type { Blocks, EntryWithBullets, TemplateJson, Tier } from "../schemas/types.js";

export type CompressionStep = "S0" | "S1" | "S2" | "S3";

const FILLER_WORDS = [
  "successfully",
  "effectively",
  "significantly",
  "various",
  "multiple",
  "responsible for"
];

function shortenText(text: string, maxChars: number): string {
  let out = text;
  for (const filler of FILLER_WORDS) {
    out = out.replace(new RegExp(`\\b${filler}\\b`, "ig"), "").replace(/\s+/g, " ").trim();
  }
  return out.length <= maxChars ? out : out.slice(0, maxChars - 1).trimEnd();
}

function mapEntries(entries: EntryWithBullets[] | undefined, mapper: (entry: EntryWithBullets) => EntryWithBullets): EntryWithBullets[] {
  return (entries ?? []).map(mapper);
}

export function applyS0(blocks: Blocks, template: TemplateJson): Blocks {
  const out = structuredClone(blocks);

  out.experience = (out.experience ?? [])
    .slice(0, template.limits.maxExperience)
    .map((entry) => ({
      ...entry,
      bullets: (entry.bullets ?? []).slice(0, template.limits.bulletsPerExperience.min)
    }));

  if (!template.limits.allowProjects) {
    out.projects = [];
  }
  if (!template.limits.allowLeadership) {
    out.leadership = [];
  }
  if (!template.limits.allowInterests) {
    out.interests = [];
  }
  if (!template.limits.allowSummary) {
    out.summary = undefined;
  }

  return out;
}

export function applyS1(blocks: Blocks, template: TemplateJson, tier: Tier): Blocks {
  const out = structuredClone(blocks);
  const maxChars = template.limits.bulletMaxChars[tier];

  for (const section of ["experience", "education", "projects", "leadership"] as const) {
    out[section] = mapEntries(out[section], (entry) => ({
      ...entry,
      bullets: (entry.bullets ?? []).map((bullet) => shortenText(bullet, maxChars))
    }));
  }

  if (out.skills?.groups) {
    out.skills.groups = out.skills.groups.slice(0, template.limits.maxSkillsLines);
    out.skills.groups = out.skills.groups.map((group) => ({
      ...group,
      items: (group.items ?? []).slice(0, 8)
    }));
  }

  return out;
}

export function applyS2(tier: Tier): Tier {
  if (tier === "Tier0") {
    return "Tier1";
  }
  if (tier === "Tier1") {
    return "Tier2";
  }
  return "Tier2";
}

export function applyS3(blocks: Blocks, template: TemplateJson): Blocks {
  const out = structuredClone(blocks);
  out.experience = (out.experience ?? []).slice(0, Math.min(3, template.limits.maxExperience)).map((entry) => ({
    ...entry,
    bullets: (entry.bullets ?? []).slice(0, template.limits.bulletsPerExperience.min)
  }));
  out.projects = [];
  out.leadership = [];
  out.interests = [];
  out.summary = undefined;
  out.customSections = [];
  return out;
}

export function forceMinimalOnePage(blocks: Blocks, template: TemplateJson): { blocks: Blocks; tier: Tier } {
  const out = applyS3(blocks, template);
  out.education = (out.education ?? []).slice(0, Math.min(1, template.limits.maxEducation));
  out.certifications = (out.certifications ?? []).slice(0, 3);
  if (out.skills?.groups) {
    out.skills.groups = out.skills.groups.slice(0, 1).map((group) => ({
      ...group,
      items: (group.items ?? []).slice(0, 6)
    }));
  }
  if (out.header?.links) {
    out.header.links = out.header.links.slice(0, 2);
  }
  return { blocks: out, tier: "Tier2" };
}
