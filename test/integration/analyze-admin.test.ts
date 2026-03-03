import path from "node:path";
import { readFile } from "node:fs/promises";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { buildApp } from "../../src/app.js";
import { env } from "../../src/config/env.js";
import { resetDatabase } from "./helpers.js";

const ADMIN_HEADER = { "X-ADMIN-KEY": env.ADMIN_KEY };

describe("analyze + admin template flow", () => {
  let app: Awaited<ReturnType<typeof buildApp>>;

  beforeEach(async () => {
    await resetDatabase();
    if (!app) {
      app = await buildApp();
      await app.ready();
    }
  });

  afterAll(async () => {
    await app.close();
  });

  it("returns analyze payload without selecting template", async () => {
    const response = await request(app.server)
      .post("/api/analyze")
      .send({
        input: {
          personalInfo: { name: "Alice" },
          workExperience: "internship",
          education: "test",
          skills: "test",
          jobText: "finance analyst role in paris",
          companyText: "bank"
        },
        config: { outputLanguage: "en" }
      })
      .expect(200);

    expect(response.body.tags.inferredIndustry).toBe("finance");
    expect(response.body.analysisPayload.tags).toBeDefined();
  });

  it("supports upload parse infer save list toggle", async () => {
    const docxPath = path.resolve(
      "/home/alvinqyr/projects/my-app/codex/CV-Agent/cv_template/CV_Yirong QIU_2025.docx"
    );
    const fileBuffer = await readFile(docxPath);

    const upload = await request(app.server)
      .post("/api/admin/templates/upload")
      .set(ADMIN_HEADER)
      .attach("file", fileBuffer, "template.docx")
      .expect(200);

    const assetId = upload.body.assetId as string;

    const parse = await request(app.server)
      .post("/api/admin/templates/parse")
      .set(ADMIN_HEADER)
      .send({ assetId })
      .expect(200);

    expect(parse.body.layoutProfile).toBeDefined();
    expect(Array.isArray(parse.body.skeleton.sectionOrder)).toBe(true);

    const infer = await request(app.server)
      .post("/api/admin/templates/infer")
      .set(ADMIN_HEADER)
      .send({
        layoutProfile: parse.body.layoutProfile,
        skeleton: parse.body.skeleton,
        adminHints: {
          country: "FR",
          industry: "finance",
          language: "en",
          pageSize: "A4"
        }
      })
      .expect(200);

    const templateSpec = {
      ...infer.body.templateSpec,
      id: "finance_fr_a4_custom"
    };

    await request(app.server)
      .post("/api/admin/templates/save")
      .set(ADMIN_HEADER)
      .send({
        name: "Finance FR A4 Custom",
        templateSpec,
        layoutProfile: parse.body.layoutProfile,
        skeleton: parse.body.skeleton,
        assetId
      })
      .expect(200);

    const list = await request(app.server)
      .get("/api/admin/templates/list")
      .set(ADMIN_HEADER)
      .expect(200);

    expect(list.body.templates.length).toBeGreaterThanOrEqual(2);

    const toggle = await request(app.server)
      .patch("/api/admin/templates/finance_fr_a4_custom/toggle")
      .set(ADMIN_HEADER)
      .send({ isActive: false })
      .expect(200);

    expect(toggle.body.isActive).toBe(false);
  });
});
