import { describe, expect, it } from "vitest";
import { applyS0, applyS1, applyS2, applyS3, forceMinimalOnePage } from "../../src/compression/algorithm.js";
import { worstCaseBlocks } from "../fixtures/blocks.js";
import { fixtureTemplate } from "../fixtures/template.js";

describe("compression algorithm", () => {
  it("S0 trims experience and bullets to template limits", () => {
    const result = applyS0(worstCaseBlocks, fixtureTemplate);
    expect(result.experience?.length).toBeLessThanOrEqual(fixtureTemplate.limits.maxExperience);
    expect(result.experience?.[0].bullets?.length).toBeLessThanOrEqual(
      fixtureTemplate.limits.bulletsPerExperience.min
    );
  });

  it("S1 enforces bullet max chars by tier", () => {
    const result = applyS1(worstCaseBlocks, fixtureTemplate, "Tier1");
    const maxChars = fixtureTemplate.limits.bulletMaxChars.Tier1;
    for (const entry of result.experience ?? []) {
      for (const bullet of entry.bullets ?? []) {
        expect(bullet.length).toBeLessThanOrEqual(maxChars);
      }
    }
  });

  it("S2 steps down tiers deterministically", () => {
    expect(applyS2("Tier0")).toBe("Tier1");
    expect(applyS2("Tier1")).toBe("Tier2");
    expect(applyS2("Tier2")).toBe("Tier2");
  });

  it("S3 removes non-essential sections", () => {
    const result = applyS3(worstCaseBlocks, fixtureTemplate);
    expect(result.projects).toEqual([]);
    expect(result.leadership).toEqual([]);
    expect(result.summary).toBeUndefined();
  });

  it("forceMinimalOnePage returns Tier2 and compact content", () => {
    const result = forceMinimalOnePage(worstCaseBlocks, fixtureTemplate);
    expect(result.tier).toBe("Tier2");
    expect(result.blocks.experience?.length).toBeLessThanOrEqual(3);
    expect(result.blocks.skills?.groups?.length).toBeLessThanOrEqual(1);
  });
});
