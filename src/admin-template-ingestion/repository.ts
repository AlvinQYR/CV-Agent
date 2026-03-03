import type { PrismaClient, ResumeTemplate } from "@prisma/client";
import { validateTemplateContract } from "../schemas/validators.js";
import type { LayoutProfile, Skeleton } from "./types.js";

export async function listTemplates(prisma: PrismaClient): Promise<ResumeTemplate[]> {
  return prisma.resumeTemplate.findMany({
    orderBy: { createdAt: "desc" }
  });
}

export async function saveTemplate(
  prisma: PrismaClient,
  params: {
    name: string;
    templateSpec: unknown;
    layoutProfile: LayoutProfile;
    skeleton: Skeleton;
    assetId?: string;
  }
): Promise<ResumeTemplate> {
  const templateSpec = validateTemplateContract(params.templateSpec);

  const existing = await prisma.resumeTemplate.findUnique({ where: { id: templateSpec.id } });
  if (existing) {
    throw new Error("TEMPLATE_ID_ALREADY_EXISTS");
  }

  return prisma.resumeTemplate.create({
    data: {
      id: templateSpec.id,
      name: params.name,
      templateJson: templateSpec,
      layoutProfileJson: params.layoutProfile,
      skeletonJson: params.skeleton,
      assetId: params.assetId,
      isActive: true
    }
  });
}

export async function toggleTemplate(
  prisma: PrismaClient,
  templateId: string,
  isActive: boolean
): Promise<ResumeTemplate> {
  return prisma.resumeTemplate.update({
    where: { id: templateId },
    data: { isActive }
  });
}
