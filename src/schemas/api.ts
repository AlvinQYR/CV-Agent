import { z } from "zod";

export const AnalyzeRequestSchema = z.object({
  input: z.object({
    personalInfo: z.unknown().optional(),
    workExperience: z.unknown().optional(),
    education: z.unknown().optional(),
    skills: z.unknown().optional(),
    jobText: z.string().optional().default(""),
    companyText: z.string().optional().default("")
  }),
  config: z
    .object({
      outputLanguage: z.string().default("en")
    })
    .optional()
    .default({ outputLanguage: "en" })
});

export const GenerateOnePageRequestSchema = z.object({
  analysisPayload: z.record(z.string(), z.unknown()),
  answers: z.record(z.string(), z.unknown()).default({}),
  templateId: z.string().optional()
});

export const AdminParseRequestSchema = z.object({
  assetId: z.string().min(1)
});

export const AdminInferRequestSchema = z.object({
  layoutProfile: z.record(z.string(), z.unknown()),
  skeleton: z.object({
    sectionOrder: z.array(z.string()),
    detectedSections: z.array(z.string()).optional()
  }),
  adminHints: z
    .object({
      country: z.string().optional(),
      industry: z.string().optional(),
      language: z.string().optional(),
      pageSize: z.string().optional()
    })
    .default({})
});

export const AdminSaveRequestSchema = z.object({
  name: z.string().min(1),
  templateSpec: z.record(z.string(), z.unknown()),
  layoutProfile: z.record(z.string(), z.unknown()),
  skeleton: z.object({
    sectionOrder: z.array(z.string()),
    detectedSections: z.array(z.string()).optional()
  }),
  assetId: z.string().optional()
});

export const AdminToggleRequestSchema = z.object({
  isActive: z.boolean()
});
