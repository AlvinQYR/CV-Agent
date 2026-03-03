import { stat } from "node:fs/promises";
import path from "node:path";
import { spawn } from "node:child_process";
import { env } from "../config/env.js";
import { AppError } from "../config/errors.js";
import { Semaphore } from "./semaphore.js";

const conversionSemaphore = new Semaphore(env.MAX_PDF_CONCURRENCY);

async function runSoffice(docxPath: string, outDir: string): Promise<void> {
  const release = await conversionSemaphore.acquire();

  try {
    await new Promise<void>((resolve, reject) => {
      const process = spawn(
        "soffice",
        [
          "--headless",
          "--nologo",
          "--nofirststartwizard",
          "--norestore",
          "--convert-to",
          "pdf",
          "--outdir",
          outDir,
          docxPath
        ],
        { stdio: ["ignore", "pipe", "pipe"] }
      );

      let stderr = "";
      const timeout = setTimeout(() => {
        process.kill("SIGKILL");
        reject(new AppError(500, "PDF_CONVERT_TIMEOUT", "LibreOffice conversion timed out"));
      }, env.PDF_CONVERT_TIMEOUT_MS);

      process.stderr.on("data", (chunk) => {
        stderr += chunk.toString();
      });

      process.on("error", (error) => {
        clearTimeout(timeout);
        reject(new AppError(500, "PDF_CONVERT_FAILED", error.message));
      });

      process.on("close", (code) => {
        clearTimeout(timeout);
        if (code === 0) {
          resolve();
          return;
        }
        reject(new AppError(500, "PDF_CONVERT_FAILED", stderr || `soffice exited with code ${code}`));
      });
    });
  } finally {
    release();
  }
}

export async function convertDocxToPdf(docxPath: string, outDir: string): Promise<{ pdfPath: string }> {
  const outputPdf = path.join(outDir, `${path.basename(docxPath, path.extname(docxPath))}.pdf`);

  let lastError: unknown;
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    try {
      await runSoffice(docxPath, outDir);
      const metadata = await stat(outputPdf);
      if (metadata.size <= 0) {
        throw new AppError(500, "PDF_EMPTY", "Converted PDF is empty");
      }
      return { pdfPath: outputPdf };
    } catch (error) {
      lastError = error;
    }
  }

  if (lastError instanceof AppError) {
    throw lastError;
  }

  throw new AppError(500, "PDF_CONVERT_FAILED", "PDF conversion failed after retry");
}
