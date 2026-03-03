-- CreateTable
CREATE TABLE "ResumeDocument" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "inputJson" JSONB NOT NULL,
    "analysisJson" JSONB NOT NULL,
    "answersJson" JSONB NOT NULL,
    "blocksJson" JSONB NOT NULL,
    "templateId" TEXT NOT NULL,
    "tierUsed" TEXT NOT NULL,
    "pdfUrl" TEXT NOT NULL,
    "pageCount" INTEGER NOT NULL,
    "compressionLog" JSONB NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ResumeDocument_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "ResumeTemplate" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ResumeTemplate" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "templateJson" JSONB NOT NULL,
    "layoutProfileJson" JSONB NOT NULL,
    "skeletonJson" JSONB NOT NULL,
    "assetId" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

