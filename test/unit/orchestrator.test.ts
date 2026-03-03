import { describe, expect, it, vi } from "vitest";
import { generateOnePageResume } from "../../src/orchestrator/generate-onepage.js";
import { minimalBlocks, worstCaseBlocks } from "../fixtures/blocks.js";
import { fixtureTemplate } from "../fixtures/template.js";

describe("generateOnePageResume", () => {
  it("returns immediately when first render is one page", async () => {
    const render = vi.fn(async () => ({
      docxPath: "/tmp/doc/resume.docx",
      renderedBlocks: minimalBlocks
    }));

    const convert = vi.fn(async () => ({ pdfPath: "/tmp/doc/resume.pdf" }));
    const count = vi.fn(async () => ({ pageCount: 1 }));

    const result = await generateOnePageResume(
      { blocks: minimalBlocks, templateJson: fixtureTemplate, outDir: "/tmp" },
      { render: render as any, convert: convert as any, count: count as any }
    );

    expect(result.pageCount).toBe(1);
    expect(result.compressionLog).toEqual([]);
  });

  it("applies compression then succeeds with one page", async () => {
    const render = vi.fn(async ({}, {}, {}, options) => ({
      docxPath: `/tmp/${options.docId}/resume.docx`,
      renderedBlocks: worstCaseBlocks
    }));

    const convert = vi.fn(async (docxPath: string) => ({ pdfPath: docxPath.replace(".docx", ".pdf") }));

    const pageCounts = [2, 2, 2, 1];
    const count = vi.fn(async () => ({ pageCount: pageCounts.shift() ?? 1 }));

    const result = await generateOnePageResume(
      { blocks: worstCaseBlocks, templateJson: fixtureTemplate, outDir: "/tmp" },
      { render: render as any, convert: convert as any, count: count as any }
    );

    expect(result.pageCount).toBe(1);
    expect(result.compressionLog.length).toBeGreaterThanOrEqual(1);
    expect(result.compressionLog.length).toBeLessThanOrEqual(6);
  });
});
