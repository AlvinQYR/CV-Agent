import { prisma } from "../../src/db/prisma.js";
import { defaultLayoutProfile, defaultSkeleton, defaultTemplateJson } from "../../src/config/default-template.js";

export async function resetDatabase() {
  await prisma.resumeDocument.deleteMany({});
  await prisma.resumeTemplate.deleteMany({});
  await prisma.resumeTemplate.create({
    data: {
      id: defaultTemplateJson.id,
      name: "Finance FR A4",
      templateJson: defaultTemplateJson,
      layoutProfileJson: defaultLayoutProfile,
      skeletonJson: defaultSkeleton,
      isActive: true
    }
  });
}
