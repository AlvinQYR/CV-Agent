import { randomUUID } from "node:crypto";
import { access } from "node:fs/promises";
import { writeFile } from "node:fs/promises";
import path from "node:path";
import type { FastifyInstance, FastifyRequest } from "fastify";
import {
  AdminInferRequestSchema,
  AdminParseRequestSchema,
  AdminSaveRequestSchema,
  AdminToggleRequestSchema
} from "../schemas/api.js";
import { env } from "../config/env.js";
import { AppError } from "../config/errors.js";
import { ensureDir } from "../utils/fs.js";
import { parseDocxTemplate } from "../admin-template-ingestion/parse-docx.js";
import { inferTemplateSpec } from "../admin-template-ingestion/infer-template.js";
import { listTemplates, saveTemplate, toggleTemplate } from "../admin-template-ingestion/repository.js";

function ensureAdmin(request: FastifyRequest): void {
  const adminKey = request.headers["x-admin-key"];
  if (adminKey !== env.ADMIN_KEY) {
    throw new AppError(401, "UNAUTHORIZED", "Invalid admin key");
  }
}

export async function registerAdminTemplateRoutes(app: FastifyInstance): Promise<void> {
  app.post("/api/admin/templates/upload", async (request) => {
    ensureAdmin(request);

    const file = await request.file();
    if (!file) {
      throw new AppError(400, "MISSING_FILE", "No file uploaded");
    }

    if (!file.filename.toLowerCase().endsWith(".docx")) {
      throw new AppError(400, "INVALID_FILE_TYPE", "Only .docx is allowed");
    }

    const assetId = randomUUID();
    const outDir = await ensureDir(path.resolve(env.OUT_DIR, "assets"));
    const targetPath = path.join(outDir, `${assetId}.docx`);
    const buffer = await file.toBuffer();
    await writeFile(targetPath, buffer);

    return { assetId };
  });

  app.post("/api/admin/templates/parse", async (request) => {
    ensureAdmin(request);
    const body = AdminParseRequestSchema.parse(request.body);
    const filePath = path.resolve(env.OUT_DIR, "assets", `${body.assetId}.docx`);
    try {
      await access(filePath);
    } catch {
      throw new AppError(404, "ASSET_NOT_FOUND", "Uploaded template asset does not exist");
    }

    const parsed = await parseDocxTemplate(filePath);
    return parsed;
  });

  app.post("/api/admin/templates/infer", async (request) => {
    ensureAdmin(request);
    const body = AdminInferRequestSchema.parse(request.body);
    return inferTemplateSpec({
      layoutProfile: body.layoutProfile,
      skeleton: body.skeleton,
      adminHints: body.adminHints
    });
  });

  app.post("/api/admin/templates/save", async (request) => {
    ensureAdmin(request);
    const body = AdminSaveRequestSchema.parse(request.body);

    try {
      const saved = await saveTemplate(app.prisma, {
        name: body.name,
        templateSpec: body.templateSpec,
        layoutProfile: body.layoutProfile,
        skeleton: body.skeleton,
        assetId: body.assetId
      });

      return {
        id: saved.id,
        isActive: saved.isActive
      };
    } catch (error) {
      if ((error as Error).message === "TEMPLATE_ID_ALREADY_EXISTS") {
        throw new AppError(400, "DUPLICATE_TEMPLATE_ID", "Template ID already exists");
      }
      throw error;
    }
  });

  app.get("/api/admin/templates/list", async (request) => {
    ensureAdmin(request);
    const templates = await listTemplates(app.prisma);
    return {
      templates: templates.map((template) => ({
        id: template.id,
        name: template.name,
        isActive: template.isActive,
        createdAt: template.createdAt,
        updatedAt: template.updatedAt
      }))
    };
  });

  app.patch<{ Params: { id: string } }>("/api/admin/templates/:id/toggle", async (request) => {
    ensureAdmin(request);
    const body = AdminToggleRequestSchema.parse(request.body);
    let updated;
    try {
      updated = await toggleTemplate(app.prisma, request.params.id, body.isActive);
    } catch {
      throw new AppError(404, "TEMPLATE_NOT_FOUND", "Template not found");
    }
    return {
      id: updated.id,
      isActive: updated.isActive
    };
  });
}
