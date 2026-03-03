import type { ResumeTemplate } from "@prisma/client";
import type { AnalyzeTags, TemplateJson } from "../schemas/types.js";
import { DEFAULT_TEMPLATE_ID } from "../config/constants.js";
import { AppError } from "../config/errors.js";

type Candidate = ResumeTemplate & { templateJson: TemplateJson };

function scoreTemplate(template: TemplateJson, tags: AnalyzeTags): number {
  let score = 0;

  if (template.meta.country === tags.countryPreference) {
    score += 40;
  }
  if (template.meta.language === tags.outputLanguage) {
    score += 25;
  }
  if (template.meta.industry === tags.inferredIndustry) {
    score += 25;
  }
  if (template.meta.roleFamily.includes(tags.roleFamily)) {
    score += 10;
  }
  if (template.meta.seniority.includes(tags.seniority)) {
    score += 5;
  }

  return score;
}

function tieBreakScore(template: TemplateJson, tags: AnalyzeTags): number {
  const countryMatch = template.meta.country === tags.countryPreference ? 1 : 0;
  const industryMatch = template.meta.industry === tags.inferredIndustry ? 1 : 0;
  return countryMatch + industryMatch;
}

export function selectTemplate(
  tags: AnalyzeTags,
  templates: Candidate[],
  explicitTemplateId?: string
): Candidate {
  if (templates.length === 0) {
    throw new AppError(500, "NO_ACTIVE_TEMPLATE", "No active templates available");
  }

  if (explicitTemplateId) {
    const selected = templates.find((template) => template.id === explicitTemplateId);
    if (!selected || !selected.isActive) {
      throw new AppError(400, "INVALID_TEMPLATE", "templateId is invalid or inactive");
    }
    return selected;
  }

  let best = templates[0];
  let bestScore = -1;
  let bestTieBreak = -1;

  for (const template of templates) {
    const score = scoreTemplate(template.templateJson as TemplateJson, tags);
    const tieBreak = tieBreakScore(template.templateJson as TemplateJson, tags);

    if (score > bestScore || (score === bestScore && tieBreak > bestTieBreak)) {
      best = template;
      bestScore = score;
      bestTieBreak = tieBreak;
    }
  }

  if (bestScore < 40) {
    const fallback = templates.find((template) => template.id === DEFAULT_TEMPLATE_ID && template.isActive);
    if (!fallback) {
      throw new AppError(500, "DEFAULT_TEMPLATE_MISSING", "Default template is missing or inactive");
    }
    return fallback;
  }

  return best;
}
