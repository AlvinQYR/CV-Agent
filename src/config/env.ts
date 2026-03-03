import { config } from "dotenv";
import { z } from "zod";

config();

const EnvSchema = z.object({
  DATABASE_URL: z.string().min(1),
  PORT: z.coerce.number().default(3000),
  ADMIN_KEY: z.string().default("change-me"),
  OUT_DIR: z.string().default("./out"),
  MAX_PDF_CONCURRENCY: z.coerce.number().default(1),
  PDF_CONVERT_TIMEOUT_MS: z.coerce.number().default(30000),
  TEMPLATE_STRICT_FONTS: z
    .string()
    .default("false")
    .transform((value) => value.toLowerCase() === "true"),
  LLM_PROVIDER: z.enum(["stub", "real"]).default("stub"),
  OPENAI_API_KEY: z.string().optional(),
  OPENAI_MODEL: z.string().default("gpt-4.1-mini")
});

export const env = EnvSchema.parse(process.env);
