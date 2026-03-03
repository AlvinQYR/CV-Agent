import { createRequire } from "node:module";
import type { Blocks, TemplateJson } from "./types.js";
import { AppError } from "../config/errors.js";

const require = createRequire(import.meta.url);
const Ajv = require("ajv");
const blocksSchema = require("./blocks.schema.json");
const templateContractSchema = require("./template-contract.schema.json");

const ajv = new Ajv({ allErrors: true, strict: false });

const validateBlocksSchema = ajv.compile(blocksSchema);
const validateTemplateSchema = ajv.compile(templateContractSchema);

export function validateBlocks(value: unknown): Blocks {
  const isValid = validateBlocksSchema(value);
  if (!isValid) {
    throw new AppError(400, "INVALID_BLOCKS_SCHEMA", ajv.errorsText(validateBlocksSchema.errors));
  }
  return value as Blocks;
}

export function validateTemplateContract(value: unknown): TemplateJson {
  const isValid = validateTemplateSchema(value);
  if (!isValid) {
    throw new AppError(400, "INVALID_TEMPLATE_CONTRACT", ajv.errorsText(validateTemplateSchema.errors));
  }
  return value as TemplateJson;
}
