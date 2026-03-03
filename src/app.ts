import path from "node:path";
import Fastify from "fastify";
import multipart from "@fastify/multipart";
import staticPlugin from "@fastify/static";
import { prisma } from "./db/prisma.js";
import { registerAnalyzeRoute } from "./routes/analyze.js";
import { registerGenerateOnePageRoute } from "./routes/generate-onepage.js";
import { registerAdminTemplateRoutes } from "./routes/admin-templates.js";
import { asAppError } from "./config/errors.js";
import { env } from "./config/env.js";
import { ensureDir } from "./utils/fs.js";

export async function buildApp() {
  const app = Fastify({ logger: false });

  app.decorate("prisma", prisma);

  await ensureDir(path.resolve(env.OUT_DIR));

  await app.register(multipart, {
    limits: {
      fileSize: 20 * 1024 * 1024,
      files: 1
    }
  });

  await app.register(staticPlugin, {
    root: path.resolve(env.OUT_DIR),
    prefix: "/out/"
  });

  await registerAnalyzeRoute(app);
  await registerGenerateOnePageRoute(app);
  await registerAdminTemplateRoutes(app);

  app.setErrorHandler((error, _request, reply) => {
    const appError = asAppError(error);
    reply.status(appError.statusCode).send({
      error: {
        code: appError.code,
        message: appError.message
      }
    });
  });

  app.addHook("onClose", async () => {
    await prisma.$disconnect();
  });

  return app;
}
