import { mkdir } from "node:fs/promises";
import path from "node:path";

export async function ensureDir(dirPath: string): Promise<string> {
  await mkdir(dirPath, { recursive: true });
  return dirPath;
}

export function joinOutDir(base: string, ...parts: string[]): string {
  return path.resolve(base, ...parts);
}
