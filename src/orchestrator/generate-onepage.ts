import { randomUUID } from "node:crypto";
import path from "node:path";
import { MAX_COMPRESSION_ITERATIONS } from "../config/constants.js";
import { AppError } from "../config/errors.js";
import type { Blocks, TemplateJson, Tier } from "../schemas/types.js";
import { convertDocxToPdf } from "../pdf/convert.js";
import { countPdfPages } from "../pdf/page-count.js";
import { renderResumeDocx } from "../render/render-resume-docx.js";
import { applyS0, applyS1, applyS2, applyS3, forceMinimalOnePage, type CompressionStep } from "../compression/algorithm.js";

export type OrchestratorDeps = {
  render: typeof renderResumeDocx;
  convert: typeof convertDocxToPdf;
  count: typeof countPdfPages;
};

export type GenerateOnePageInput = {
  blocks: Blocks;
  templateJson: TemplateJson;
  outDir: string;
};

export type GenerateOnePageOutput = {
  docId: string;
  blocks: Blocks;
  tierUsed: Tier;
  pdfPath: string;
  pdfUrl: string;
  pageCount: number;
  compressionLog: CompressionStep[];
};

const DEFAULT_DEPS: OrchestratorDeps = {
  render: renderResumeDocx,
  convert: convertDocxToPdf,
  count: countPdfPages
};

const STEP_SEQUENCE: CompressionStep[] = ["S0", "S1", "S2", "S3", "S0", "S1"];

function applyCompressionStep(step: CompressionStep, blocks: Blocks, tier: Tier, templateJson: TemplateJson): { blocks: Blocks; tier: Tier } {
  if (step === "S0") {
    return { blocks: applyS0(blocks, templateJson), tier };
  }
  if (step === "S1") {
    return { blocks: applyS1(blocks, templateJson, tier), tier };
  }
  if (step === "S2") {
    return { blocks, tier: applyS2(tier) };
  }
  return { blocks: applyS3(blocks, templateJson), tier };
}

export async function generateOnePageResume(
  input: GenerateOnePageInput,
  deps: OrchestratorDeps = DEFAULT_DEPS
): Promise<GenerateOnePageOutput> {
  const docId = randomUUID();
  const compressionLog: CompressionStep[] = [];
  let workingBlocks = structuredClone(input.blocks);
  let tier: Tier = "Tier0";

  for (let loop = 0; loop < MAX_COMPRESSION_ITERATIONS; loop += 1) {
    const rendered = await deps.render(workingBlocks, input.templateJson, tier, {
      outDir: input.outDir,
      docId
    });

    workingBlocks = rendered.renderedBlocks;

    const outputDir = path.dirname(rendered.docxPath);
    const { pdfPath } = await deps.convert(rendered.docxPath, outputDir);
    const { pageCount } = await deps.count(pdfPath);

    if (pageCount === 1) {
      return {
        docId,
        blocks: workingBlocks,
        tierUsed: tier,
        pdfPath,
        pdfUrl: `/out/${docId}/resume.pdf`,
        pageCount,
        compressionLog
      };
    }

    const step = STEP_SEQUENCE[loop];
    const compressed = applyCompressionStep(step, workingBlocks, tier, input.templateJson);
    workingBlocks = compressed.blocks;
    tier = compressed.tier;
    compressionLog.push(step);
  }

  const forced = forceMinimalOnePage(workingBlocks, input.templateJson);
  workingBlocks = forced.blocks;
  tier = forced.tier;

  const rendered = await deps.render(workingBlocks, input.templateJson, tier, {
    outDir: input.outDir,
    docId
  });
  const outputDir = path.dirname(rendered.docxPath);
  const { pdfPath } = await deps.convert(rendered.docxPath, outputDir);
  const { pageCount } = await deps.count(pdfPath);

  if (pageCount !== 1) {
    throw new AppError(500, "ONE_PAGE_CONSTRAINT_FAILED", "Failed to produce a one-page PDF after forceMinimalOnePage");
  }

  return {
    docId,
    blocks: rendered.renderedBlocks,
    tierUsed: tier,
    pdfPath,
    pdfUrl: `/out/${docId}/resume.pdf`,
    pageCount,
    compressionLog: [...compressionLog, "S3"]
  };
}
