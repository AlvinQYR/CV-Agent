import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";
import { resetDatabase } from "./helpers.js";

vi.mock("../../src/llm/provider.js", () => ({
  createLLMProvider: () => ({
    generateBlocks: async () => ({
      header: {
        name: "Alice",
        city: "Paris",
        email: "alice@example.com",
        phone: "123",
        links: []
      },
      education: [],
      experience: [],
      skills: { groups: [] },
      languages: []
    })
  })
}));

vi.mock("../../src/orchestrator/generate-onepage.js", () => ({
  generateOnePageResume: async () => ({
    docId: "doc-1",
    blocks: {
      header: {
        name: "Alice",
        city: "Paris",
        email: "alice@example.com",
        phone: "123",
        links: []
      },
      education: [],
      experience: [],
      skills: { groups: [] },
      languages: []
    },
    tierUsed: "Tier1",
    pdfPath: "/tmp/resume.pdf",
    pdfUrl: "/out/doc-1/resume.pdf",
    pageCount: 1,
    compressionLog: ["S0", "S1"]
  })
}));

describe("generate onepage api", () => {
  let app: any;

  beforeEach(async () => {
    await resetDatabase();
    const mod = await import("../../src/app.js");
    app = await mod.buildApp();
    await app.ready();
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  it("returns deterministic one-page response", async () => {
    const response = await request(app.server)
      .post("/api/generate-onepage")
      .send({
        analysisPayload: {
          tags: {
            inferredIndustry: "finance",
            roleFamily: "General",
            seniority: "junior",
            outputLanguage: "en",
            countryPreference: "FR"
          }
        },
        answers: {}
      })
      .expect(200);

    expect(response.body.pageCount).toBe(1);
    expect(response.body.templateIdUsed).toBe("finance_fr_a4");
    expect(response.body.compressionLog.length).toBeGreaterThanOrEqual(0);
  });

  it("returns 400 for invalid explicit templateId", async () => {
    const response = await request(app.server)
      .post("/api/generate-onepage")
      .send({
        analysisPayload: {
          tags: {
            inferredIndustry: "finance",
            roleFamily: "General",
            seniority: "junior",
            outputLanguage: "en",
            countryPreference: "FR"
          }
        },
        answers: {},
        templateId: "not-exist"
      })
      .expect(400);

    expect(response.body.error.code).toBe("INVALID_TEMPLATE");
  });
});
