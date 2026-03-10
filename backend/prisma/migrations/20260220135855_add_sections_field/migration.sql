-- AlterTable
ALTER TABLE "cases" ADD COLUMN     "sections" JSONB;

-- AlterTable
ALTER TABLE "news" ADD COLUMN     "sections" JSONB;

-- AlterTable
ALTER TABLE "solutions" ADD COLUMN     "sections" JSONB;
