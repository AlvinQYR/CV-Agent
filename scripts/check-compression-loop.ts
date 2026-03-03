import { prisma } from "../src/db/prisma.js";
import type { TemplateJson } from "../src/schemas/types.js";
import { worstCaseBlocks } from "../test/fixtures/blocks.js";
import { generateOnePageResume } from "../src/orchestrator/generate-onepage.js";
import { env } from "../src/config/env.js";

async function main() {
  const template = await prisma.resumeTemplate.findUnique({ where: { id: "finance_fr_a4" } });
  if (!template) {
    throw new Error("Default template finance_fr_a4 not found");
  }

  const result = await generateOnePageResume({
    blocks: worstCaseBlocks,
    templateJson: template.templateJson as TemplateJson,
    outDir: env.OUT_DIR
  });

  if (result.compressionLog.length > 6) {
    throw new Error(`compressionLog exceeds max iterations: ${result.compressionLog.length}`);
  }

  if (result.pageCount !== 1) {
    throw new Error(`Expected pageCount=1 but got ${result.pageCount}`);
  }

  console.log(`Compression loop check passed. log=${result.compressionLog.join(",") || "empty"}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
