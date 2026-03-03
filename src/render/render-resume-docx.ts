import { randomUUID } from "node:crypto";
import { writeFile } from "node:fs/promises";
import path from "node:path";
import {
  AlignmentType,
  Document,
  LevelFormat,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel
} from "docx";
import type { Blocks, EntryWithBullets, TemplateJson, Tier } from "../schemas/types.js";
import { ensureDir } from "../utils/fs.js";
import { applyDefensiveLimits } from "../compression/limits.js";

function mmToTwips(mm: number): number {
  return Math.round((mm / 25.4) * 1440);
}

function ptToHalfPoint(pt: number): number {
  return Math.round(pt * 2);
}

function entryHeadline(entry: EntryWithBullets): string {
  const left = [entry.organization, entry.title].filter(Boolean).join(" - ");
  const right = [entry.city, entry.dates].filter(Boolean).join(" | ");
  return [left, right].filter(Boolean).join(" | ");
}

function sectionTitle(label: string, fontFamily: string, size: number): Paragraph {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 80, after: 80 },
    children: [
      new TextRun({
        text: label.toUpperCase(),
        bold: true,
        font: fontFamily,
        size
      })
    ]
  });
}

function renderEntries(
  title: string,
  entries: EntryWithBullets[] | undefined,
  fontFamily: string,
  size: number,
  lineSpacingTwips: number,
  paragraphAfterTwips: number
): Paragraph[] {
  if (!entries || entries.length === 0) {
    return [];
  }

  const paragraphs: Paragraph[] = [sectionTitle(title, fontFamily, size)];

  for (const entry of entries) {
    paragraphs.push(
      new Paragraph({
        alignment: AlignmentType.LEFT,
        spacing: { line: lineSpacingTwips, after: paragraphAfterTwips },
        children: [
          new TextRun({
            text: entryHeadline(entry),
            bold: true,
            font: fontFamily,
            size
          })
        ]
      })
    );

    for (const bullet of entry.bullets ?? []) {
      paragraphs.push(
        new Paragraph({
          numbering: { reference: "resume-bullets", level: 0 },
          spacing: { line: lineSpacingTwips, after: paragraphAfterTwips },
          children: [
            new TextRun({
              text: bullet,
              font: fontFamily,
              size
            })
          ]
        })
      );
    }
  }

  return paragraphs;
}

function renderSkills(blocks: Blocks, fontFamily: string, size: number, lineSpacingTwips: number, paragraphAfterTwips: number): Paragraph[] {
  if (!blocks.skills?.groups || blocks.skills.groups.length === 0) {
    return [];
  }

  const text = blocks.skills.groups
    .map((group) => `${group.name ?? "Group"}: ${(group.items ?? []).join(", ")}`)
    .join("; ");

  return [
    sectionTitle("skills", fontFamily, size),
    new Paragraph({
      spacing: { line: lineSpacingTwips, after: paragraphAfterTwips },
      children: [
        new TextRun({
          text,
          font: fontFamily,
          size
        })
      ]
    })
  ];
}

function renderSimpleList(
  title: string,
  values: string[] | undefined,
  fontFamily: string,
  size: number,
  lineSpacingTwips: number,
  paragraphAfterTwips: number
): Paragraph[] {
  if (!values || values.length === 0) {
    return [];
  }

  const paragraphs: Paragraph[] = [sectionTitle(title, fontFamily, size)];
  for (const value of values) {
    paragraphs.push(
      new Paragraph({
        numbering: { reference: "resume-bullets", level: 0 },
        spacing: { line: lineSpacingTwips, after: paragraphAfterTwips },
        children: [new TextRun({ text: value, font: fontFamily, size })]
      })
    );
  }

  return paragraphs;
}

export async function renderResumeDocx(
  blocks: Blocks,
  templateJson: TemplateJson,
  tier: Tier,
  options: { outDir: string; docId?: string }
): Promise<{ docxPath: string; renderedBlocks: Blocks }> {
  const profile = templateJson.tiers[tier];
  const fontFamily = templateJson.typography.fontFamily;
  const size = ptToHalfPoint(profile.fontSize);
  const lineSpacingTwips = Math.round(profile.lineSpacing * 240);
  const paragraphAfterTwips = Math.round(profile.paragraphSpacing * 20);

  const constrainedBlocks = applyDefensiveLimits(blocks, templateJson, tier);

  const children: Paragraph[] = [];
  const sectionRenderers: Record<string, () => Paragraph[]> = {
    header: () => {
      const h = constrainedBlocks.header;
      if (!h) {
        return [];
      }
      const links = (h.links ?? []).join(" | ");
      const contact = [h.city, h.email, h.phone, links].filter(Boolean).join(" | ");
      return [
        new Paragraph({
          spacing: { line: lineSpacingTwips, after: paragraphAfterTwips },
          children: [
            new TextRun({
              text: h.name ?? "",
              bold: true,
              font: fontFamily,
              size: size + 4
            })
          ]
        }),
        new Paragraph({
          spacing: { line: lineSpacingTwips, after: paragraphAfterTwips },
          children: [new TextRun({ text: contact, font: fontFamily, size })]
        })
      ];
    },
    summary: () => {
      if (!constrainedBlocks.summary) {
        return [];
      }
      return [
        sectionTitle("summary", fontFamily, size),
        new Paragraph({
          spacing: { line: lineSpacingTwips, after: paragraphAfterTwips },
          children: [new TextRun({ text: constrainedBlocks.summary, font: fontFamily, size })]
        })
      ];
    },
    education: () =>
      renderEntries("education", constrainedBlocks.education, fontFamily, size, lineSpacingTwips, paragraphAfterTwips),
    experience: () =>
      renderEntries("experience", constrainedBlocks.experience, fontFamily, size, lineSpacingTwips, paragraphAfterTwips),
    projects: () =>
      renderEntries("projects", constrainedBlocks.projects, fontFamily, size, lineSpacingTwips, paragraphAfterTwips),
    leadership: () =>
      renderEntries("leadership", constrainedBlocks.leadership, fontFamily, size, lineSpacingTwips, paragraphAfterTwips),
    skills: () => renderSkills(constrainedBlocks, fontFamily, size, lineSpacingTwips, paragraphAfterTwips),
    languages: () =>
      renderSimpleList("languages", constrainedBlocks.languages, fontFamily, size, lineSpacingTwips, paragraphAfterTwips),
    certifications: () =>
      renderSimpleList(
        "certifications",
        constrainedBlocks.certifications,
        fontFamily,
        size,
        lineSpacingTwips,
        paragraphAfterTwips
      ),
    interests: () =>
      renderSimpleList("interests", constrainedBlocks.interests, fontFamily, size, lineSpacingTwips, paragraphAfterTwips),
    customSections: () => {
      const sections = constrainedBlocks.customSections ?? [];
      const rendered: Paragraph[] = [];
      for (const section of sections) {
        rendered.push(sectionTitle(section.title ?? "CUSTOM", fontFamily, size));
        for (const item of section.items ?? []) {
          rendered.push(
            new Paragraph({
              numbering: { reference: "resume-bullets", level: 0 },
              spacing: { line: lineSpacingTwips, after: paragraphAfterTwips },
              children: [new TextRun({ text: item, font: fontFamily, size })]
            })
          );
        }
      }
      return rendered;
    }
  };

  for (const section of templateJson.sectionOrder) {
    const renderer = sectionRenderers[section];
    if (!renderer) {
      continue;
    }
    const rendered = renderer();
    if (rendered.length > 0) {
      children.push(...rendered);
    }
  }

  const doc = new Document({
    numbering: {
      config: [
        {
          reference: "resume-bullets",
          levels: [
            {
              level: 0,
              format: LevelFormat.BULLET,
              text: "•",
              alignment: AlignmentType.LEFT,
              style: { paragraph: { indent: { left: 720, hanging: 360 } } }
            }
          ]
        }
      ]
    },
    sections: [
      {
        properties: {
          page: {
            size: {
              width: mmToTwips(templateJson.page.width_mm),
              height: mmToTwips(templateJson.page.height_mm)
            },
            margin: {
              top: mmToTwips(templateJson.page.margin_mm.top),
              bottom: mmToTwips(templateJson.page.margin_mm.bottom),
              left: mmToTwips(templateJson.page.margin_mm.left),
              right: mmToTwips(templateJson.page.margin_mm.right)
            }
          }
        },
        children
      }
    ]
  });

  const buffer = await Packer.toBuffer(doc);
  const docId = options.docId ?? randomUUID();
  const outputDir = await ensureDir(path.resolve(options.outDir, docId));
  const docxPath = path.join(outputDir, "resume.docx");
  await writeFile(docxPath, buffer);

  return {
    docxPath,
    renderedBlocks: constrainedBlocks
  };
}
