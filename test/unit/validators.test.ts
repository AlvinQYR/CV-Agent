import { describe, expect, it } from "vitest";
import { validateBlocks, validateTemplateContract } from "../../src/schemas/validators.js";
import { minimalBlocks } from "../fixtures/blocks.js";
import { fixtureTemplate } from "../fixtures/template.js";

describe("schema validators", () => {
  it("accepts valid blocks", () => {
    expect(() => validateBlocks(minimalBlocks)).not.toThrow();
  });

  it("rejects invalid blocks", () => {
    expect(() => validateBlocks({ header: { links: "bad" } })).toThrow();
  });

  it("accepts valid template contract", () => {
    expect(() => validateTemplateContract(fixtureTemplate)).not.toThrow();
  });

  it("rejects invalid template contract", () => {
    const bad = { ...fixtureTemplate, tiers: { Tier0: {} } };
    expect(() => validateTemplateContract(bad)).toThrow();
  });
});
