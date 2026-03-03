import { readFile } from "node:fs/promises";
import JSZip from "jszip";
import type { LayoutProfile, Skeleton } from "./types.js";

const SECTION_KEYWORDS = [
  "header",
  "summary",
  "education",
  "experience",
  "projects",
  "leadership",
  "skills",
  "languages",
  "certifications",
  "interests"
];

function twipsToMm(value: string | undefined): number | undefined {
  if (!value) {
    return undefined;
  }
  const twips = Number(value);
  if (!Number.isFinite(twips)) {
    return undefined;
  }
  return Number(((twips / 1440) * 25.4).toFixed(2));
}

function extractAttr(xml: string, tag: string, attr: string): string | undefined {
  const match = xml.match(new RegExp(`<${tag}[^>]*\\b${attr}="([^"]+)"`, "i"));
  return match?.[1];
}

function detectSections(documentXml: string): string[] {
  const textMatches = [...documentXml.matchAll(/<w:t[^>]*>(.*?)<\/w:t>/g)].map((item) =>
    item[1].trim().toLowerCase()
  );

  const found = new Set<string>();
  for (const text of textMatches) {
    for (const section of SECTION_KEYWORDS) {
      if (text === section || text.includes(section)) {
        found.add(section);
      }
    }
  }

  const ordered = SECTION_KEYWORDS.filter((section) => found.has(section));
  return ordered.length > 0 ? ordered : ["header", "education", "experience", "skills", "languages"];
}

export async function parseDocxTemplate(docxPath: string): Promise<{ layoutProfile: LayoutProfile; skeleton: Skeleton }> {
  const buffer = await readFile(docxPath);
  const zip = await JSZip.loadAsync(buffer);

  const documentXml = (await zip.file("word/document.xml")?.async("string")) ?? "";
  const stylesXml = (await zip.file("word/styles.xml")?.async("string")) ?? "";

  const pageWidthMm = twipsToMm(extractAttr(documentXml, "w:pgSz", "w:w"));
  const pageHeightMm = twipsToMm(extractAttr(documentXml, "w:pgSz", "w:h"));

  const layoutProfile: LayoutProfile = {
    pageSize: pageWidthMm === 210 && pageHeightMm === 297 ? "A4" : "Letter",
    widthMm: pageWidthMm,
    heightMm: pageHeightMm,
    marginsMm: {
      top: twipsToMm(extractAttr(documentXml, "w:pgMar", "w:top")),
      bottom: twipsToMm(extractAttr(documentXml, "w:pgMar", "w:bottom")),
      left: twipsToMm(extractAttr(documentXml, "w:pgMar", "w:left")),
      right: twipsToMm(extractAttr(documentXml, "w:pgMar", "w:right"))
    },
    defaultFont: extractAttr(stylesXml, "w:rFonts", "w:ascii") ?? "Liberation Serif",
    paragraphSpacing: Number(extractAttr(stylesXml, "w:spacing", "w:after") ?? "0") / 20
  };

  const sectionOrder = detectSections(documentXml);
  return {
    layoutProfile,
    skeleton: {
      sectionOrder,
      detectedSections: sectionOrder
    }
  };
}
