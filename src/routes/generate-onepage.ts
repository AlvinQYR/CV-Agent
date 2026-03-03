import type { FastifyInstance } from "fastify";
import { Prisma } from "@prisma/client";
import { GenerateOnePageRequestSchema } from "../schemas/api.js";
import { AppError } from "../config/errors.js";
import { createLLMProvider } from "../llm/provider.js";
import { validateBlocks } from "../schemas/validators.js";
import { selectTemplate } from "../template-selection/select-template.js";
import { generateOnePageResume } from "../orchestrator/generate-onepage.js";
import type { AnalyzeTags, TemplateJson } from "../schemas/types.js";
import { env } from "../config/env.js";

function normalizeTags(value: unknown): AnalyzeTags {
  const source = (value ?? {}) as Partial<AnalyzeTags>;
  return {
    inferredIndustry: source.inferredIndustry ?? "finance",
    roleFamily: source.roleFamily ?? "General",
    seniority: source.seniority ?? "junior",
    outputLanguage: source.outputLanguage ?? "en",
    countryPreference: source.countryPreference ?? "FR"
  };
}

export async function registerGenerateOnePageRoute(app: FastifyInstance): Promise<void> {
  const llm = createLLMProvider();

  app.post("/api/generate-onepage", async (request) => {
    const body = GenerateOnePageRequestSchema.parse(request.body);
    const tags = normalizeTags(body.analysisPayload.tags);

    const templates = await app.prisma.resumeTemplate.findMany({ where: { isActive: true } });
    const selected = selectTemplate(tags, templates as Array<any>, body.templateId);
    const templateJson = selected.templateJson as TemplateJson;

    const llmOutput = await llm.generateBlocks({
      analysisPayload: body.analysisPayload,
      answers: body.answers,
      templateJson,
      tier: "Tier0",
      tags
    });

    const blocks = validateBlocks(llmOutput);

    const generated = await generateOnePageResume({
      blocks,
      templateJson,
      outDir: env.OUT_DIR
    });

    if (generated.pageCount !== 1) {
      throw new AppError(500, "ONE_PAGE_CONSTRAINT_FAILED", "Generated PDF has more than one page");
    }

    const doc = await app.prisma.resumeDocument.create({
      data: {
        inputJson: body.analysisPayload as Prisma.JsonObject,
        analysisJson: { tags },
        answersJson: body.answers as Prisma.JsonObject,
        blocksJson: generated.blocks,
        templateId: selected.id,
        tierUsed: generated.tierUsed,
        pdfUrl: generated.pdfUrl,
        pageCount: generated.pageCount,
        compressionLog: generated.compressionLog
      }
    });

    return {
      docId: doc.id,
      templateIdUsed: selected.id,
      tierUsed: generated.tierUsed,
      blocks: generated.blocks,
      pdfUrl: generated.pdfUrl,
      pageCount: generated.pageCount,
      compressionLog: generated.compressionLog
    };
  });
}
