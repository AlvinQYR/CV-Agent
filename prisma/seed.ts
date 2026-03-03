import { PrismaClient } from "@prisma/client";
import { defaultLayoutProfile, defaultSkeleton, defaultTemplateJson } from "../src/config/default-template.js";

const prisma = new PrismaClient();

async function main() {
  await prisma.resumeTemplate.upsert({
    where: { id: defaultTemplateJson.id },
    update: {
      name: "Finance FR A4",
      templateJson: defaultTemplateJson,
      layoutProfileJson: defaultLayoutProfile,
      skeletonJson: defaultSkeleton,
      isActive: true
    },
    create: {
      id: defaultTemplateJson.id,
      name: "Finance FR A4",
      templateJson: defaultTemplateJson,
      layoutProfileJson: defaultLayoutProfile,
      skeletonJson: defaultSkeleton,
      assetId: null,
      isActive: true
    }
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
