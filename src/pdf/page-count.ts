import { readFile } from "node:fs/promises";
import { PDFDocument } from "pdf-lib";

export async function countPdfPages(pdfPath: string): Promise<{ pageCount: number }> {
  const buffer = await readFile(pdfPath);
  const pdf = await PDFDocument.load(buffer);
  return { pageCount: pdf.getPageCount() };
}
