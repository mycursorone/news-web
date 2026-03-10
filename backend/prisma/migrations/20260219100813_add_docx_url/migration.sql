-- AlterTable
ALTER TABLE "admin_users" ADD COLUMN     "email" VARCHAR(255),
ADD COLUMN     "role" VARCHAR(20) NOT NULL DEFAULT 'admin';

-- AlterTable
ALTER TABLE "cases" ADD COLUMN     "docxUrl" VARCHAR(500);

-- AlterTable
ALTER TABLE "news" ADD COLUMN     "docxUrl" VARCHAR(500);

-- AlterTable
ALTER TABLE "solutions" ADD COLUMN     "docxUrl" VARCHAR(500);
