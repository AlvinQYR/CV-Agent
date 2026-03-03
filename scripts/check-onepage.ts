import { prisma } from "../src/db/prisma.js";
import type { TemplateJson } from "../src/schemas/types.js";
import { minimalBlocks, worstCaseBlocks } from "../test/fixtures/blocks.js";
import { generateOnePageResume } from "../src/orchestrator/generate-onepage.js";
import { env } from "../src/config/env.js";

const fixtures = [
  { name: "minimal", blocks: minimalBlocks },
  { name: "typical", blocks: minimalBlocks },
  { name: "worst-case", blocks: worstCaseBlocks }
];

async function main() {
  const templates = await prisma.resumeTemplate.findMany({ where: { isActive: true } });

  for (const template of templates) {
    for (const fixture of fixtures) {
      const result = await generateOnePageResume({
        blocks: fixture.blocks,
        templateJson: template.templateJson as TemplateJson,
        outDir: env.OUT_DIR
      });

      if (result.pageCount !== 1) {
        throw new Error(`Template ${template.id} with fixture ${fixture.name} generated ${result.pageCount} pages`);
      }
    }
  }

  console.log(`One-page integration passed for ${templates.length} templates and ${fixtures.length} fixtures.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
