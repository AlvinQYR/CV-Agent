import type { Blocks, EntryWithBullets, TemplateJson, Tier } from "../schemas/types.js";

function truncateEntries(entries: EntryWithBullets[] | undefined, maxEntries: number, maxBullets: number): EntryWithBullets[] {
  if (!entries) {
    return [];
  }

  return entries.slice(0, maxEntries).map((entry) => ({
    ...entry,
    bullets: (entry.bullets ?? []).slice(0, maxBullets)
  }));
}

function truncateByChars(values: string[] | undefined, maxChars: number): string[] {
  return (values ?? []).map((value) => (value.length > maxChars ? value.slice(0, maxChars - 1).trimEnd() : value));
}

export function applyDefensiveLimits(blocks: Blocks, template: TemplateJson, tier: Tier): Blocks {
  const limited = structuredClone(blocks);

  limited.experience = truncateEntries(
    blocks.experience,
    template.limits.maxExperience,
    template.limits.bulletsPerExperience.max
  );

  limited.education = truncateEntries(
    blocks.education,
    template.limits.maxEducation,
    template.limits.bulletsPerExperience.max
  );

  limited.projects = template.limits.allowProjects
    ? truncateEntries(blocks.projects, template.limits.maxExperience, template.limits.bulletsPerExperience.max)
    : [];

  limited.leadership = template.limits.allowLeadership
    ? truncateEntries(blocks.leadership, template.limits.maxExperience, template.limits.bulletsPerExperience.max)
    : [];

  if (!template.limits.allowSummary) {
    limited.summary = undefined;
  }
  if (!template.limits.allowInterests) {
    limited.interests = [];
  }
  if (!template.limits.allowCertifications) {
    limited.certifications = [];
  }

  const maxChars = template.limits.bulletMaxChars[tier];
  for (const section of ["education", "experience", "projects", "leadership"] as const) {
    const entries = limited[section] ?? [];
    for (const entry of entries) {
      entry.bullets = truncateByChars(entry.bullets, maxChars);
    }
  }

  if (limited.skills?.groups && template.limits.maxSkillsLines >= 0) {
    limited.skills.groups = limited.skills.groups.slice(0, template.limits.maxSkillsLines);
  }

  return limited;
}
