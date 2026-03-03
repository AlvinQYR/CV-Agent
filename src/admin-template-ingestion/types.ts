import type { TemplateJson } from "../schemas/types.js";

export type LayoutProfile = {
  pageSize?: string;
  widthMm?: number;
  heightMm?: number;
  marginsMm?: {
    top?: number;
    bottom?: number;
    left?: number;
    right?: number;
  };
  defaultFont?: string;
  paragraphSpacing?: number;
};

export type Skeleton = {
  sectionOrder: string[];
  detectedSections?: string[];
};

export type InferTemplateInput = {
  layoutProfile: LayoutProfile;
  skeleton: Skeleton;
  adminHints: {
    country?: string;
    industry?: string;
    language?: string;
    pageSize?: string;
  };
};

export type InferTemplateOutput = {
  templateSpec: TemplateJson;
  warnings: string[];
  confidence: number;
};
