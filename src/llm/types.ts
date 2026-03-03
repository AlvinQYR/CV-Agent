import type { AnalyzeTags, Blocks, TemplateJson, Tier } from "../schemas/types.js";

export type GenerateBlocksInput = {
  analysisPayload: Record<string, unknown>;
  answers: Record<string, unknown>;
  templateJson: TemplateJson;
  tier: Tier;
  tags: AnalyzeTags;
};

export interface LLMProvider {
  generateBlocks(input: GenerateBlocksInput): Promise<unknown>;
}

export type ParsedLLMResponse = {
  blocks: Blocks;
};
