import { prisma } from "../src/db/prisma.js";
import { validateTemplateContract } from "../src/schemas/validators.js";

async function main() {
  const templates = await prisma.resumeTemplate.findMany();

  if (templates.length === 0) {
    throw new Error("No templates found");
  }

  for (const template of templates) {
    validateTemplateContract(template.templateJson);
  }

  console.log(`Template contract validation passed (${templates.length} templates).`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
