-- Rename existing columns
ALTER TABLE "sidebar_configs" RENAME COLUMN "sortRule" TO "caseSortRule";
ALTER TABLE "sidebar_configs" RENAME COLUMN "manualIds" TO "caseManualIds";

-- Update default value for caseSortRule (was 'manual', now 'latest')
ALTER TABLE "sidebar_configs" ALTER COLUMN "caseSortRule" SET DEFAULT 'latest';

-- Add new columns
ALTER TABLE "sidebar_configs" ADD COLUMN "caseLimit" INTEGER NOT NULL DEFAULT 4;
ALTER TABLE "sidebar_configs" ADD COLUMN "newsLimit" INTEGER NOT NULL DEFAULT 4;
ALTER TABLE "sidebar_configs" ADD COLUMN "newsSortRule" TEXT NOT NULL DEFAULT 'latest';
