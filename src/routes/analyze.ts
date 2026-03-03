import type { FastifyInstance } from "fastify";
import { AnalyzeRequestSchema } from "../schemas/api.js";
import type { AnalyzeTags } from "../schemas/types.js";

function inferIndustry(text: string): string {
  const source = text.toLowerCase();
  if (/(finance|bank|valuation|m&a|capital)/.test(source)) {
    return "finance";
  }
  if (/(consult|strategy|case study)/.test(source)) {
    return "consulting";
  }
  if (/(software|engineering|backend|frontend|ai|data)/.test(source)) {
    return "tech";
  }
  return "general";
}

function inferCountry(text: string): string {
  const source = text.toLowerCase();
  if (/(france|paris|fr\b)/.test(source)) {
    return "FR";
  }
  if (/(united states|new york|us\b|usa)/.test(source)) {
    return "US";
  }
  if (/(china|beijing|cn\b)/.test(source)) {
    return "CN";
  }
  return "FR";
}

function inferSeniority(workExperience: unknown): string {
  const text = JSON.stringify(workExperience ?? "").toLowerCase();
  if (/(intern|trainee)/.test(text)) {
    return "intern";
  }
  if (/(senior|lead|manager|director)/.test(text)) {
    return "senior";
  }
  if (/(3 years|4 years|5 years|6 years|7 years|8 years)/.test(text)) {
    return "mid";
  }
  return "junior";
}

export async function registerAnalyzeRoute(app: FastifyInstance): Promise<void> {
  app.post("/api/analyze", async (request) => {
    const parsed = AnalyzeRequestSchema.parse(request.body);

    const contextText = `${parsed.input.jobText ?? ""}\n${parsed.input.companyText ?? ""}`;
    const tags: AnalyzeTags = {
      inferredIndustry: inferIndustry(contextText),
      roleFamily: "General",
      seniority: inferSeniority(parsed.input.workExperience),
      outputLanguage: parsed.config.outputLanguage,
      countryPreference: inferCountry(contextText)
    };

    return {
      tags,
      questions: [],
      analysisPayload: {
        ...parsed.input,
        tags
      }
    };
  });
}
