-- CreateTable
CREATE TABLE "admin_users" (
    "id" SERIAL NOT NULL,
    "username" VARCHAR(50) NOT NULL,
    "passwordHash" VARCHAR(255) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "admin_users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "channels" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "slug" VARCHAR(100) NOT NULL,
    "coverImage" VARCHAR(500),
    "description" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "channels_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "solutions" (
    "id" SERIAL NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "slug" VARCHAR(100) NOT NULL,
    "summary" TEXT,
    "contentHtml" TEXT,
    "outline" JSONB,
    "metaTitle" VARCHAR(70),
    "metaDescription" VARCHAR(160),
    "coverImage" VARCHAR(500),
    "status" TEXT NOT NULL DEFAULT 'draft',
    "publishedAt" TIMESTAMP(3),
    "hits" INTEGER NOT NULL DEFAULT 0,
    "channelId" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "solutions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cases" (
    "id" SERIAL NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "slug" VARCHAR(100) NOT NULL,
    "summary" TEXT,
    "contentHtml" TEXT,
    "outline" JSONB,
    "metaTitle" VARCHAR(70),
    "metaDescription" VARCHAR(160),
    "coverImage" VARCHAR(500),
    "status" TEXT NOT NULL DEFAULT 'draft',
    "publishedAt" TIMESTAMP(3),
    "hits" INTEGER NOT NULL DEFAULT 0,
    "targetSolutionId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "cases_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "news" (
    "id" SERIAL NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "slug" VARCHAR(100) NOT NULL,
    "summary" TEXT,
    "contentHtml" TEXT,
    "outline" JSONB,
    "metaTitle" VARCHAR(70),
    "metaDescription" VARCHAR(160),
    "coverImage" VARCHAR(500),
    "status" TEXT NOT NULL DEFAULT 'draft',
    "publishedAt" TIMESTAMP(3),
    "hits" INTEGER NOT NULL DEFAULT 0,
    "relatedSolutionId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "news_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "filter_tags" (
    "id" SERIAL NOT NULL,
    "groupType" VARCHAR(20) NOT NULL,
    "label" VARCHAR(50) NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "filter_tags_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "content_tag_map" (
    "contentId" INTEGER NOT NULL,
    "tagId" INTEGER NOT NULL,
    "contentType" VARCHAR(20) NOT NULL,

    CONSTRAINT "content_tag_map_pkey" PRIMARY KEY ("contentId","tagId","contentType")
);

-- CreateTable
CREATE TABLE "sidebar_configs" (
    "id" SERIAL NOT NULL,
    "contentId" INTEGER NOT NULL,
    "contentType" VARCHAR(20) NOT NULL DEFAULT 'solution',
    "sortRule" TEXT NOT NULL DEFAULT 'manual',
    "manualIds" INTEGER[] DEFAULT ARRAY[]::INTEGER[],
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "sidebar_configs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "content_images" (
    "id" SERIAL NOT NULL,
    "contentId" INTEGER NOT NULL,
    "contentType" VARCHAR(20) NOT NULL,
    "filename" VARCHAR(255) NOT NULL,
    "altText" VARCHAR(255),
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "content_images_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "redirect_map" (
    "oldPath" VARCHAR(255) NOT NULL,
    "newPath" VARCHAR(255) NOT NULL,
    "statusCode" INTEGER NOT NULL DEFAULT 301,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "redirect_map_pkey" PRIMARY KEY ("oldPath")
);

-- CreateIndex
CREATE UNIQUE INDEX "admin_users_username_key" ON "admin_users"("username");

-- CreateIndex
CREATE UNIQUE INDEX "channels_slug_key" ON "channels"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "solutions_slug_key" ON "solutions"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "cases_slug_key" ON "cases"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "news_slug_key" ON "news"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "sidebar_configs_contentId_key" ON "sidebar_configs"("contentId");

-- AddForeignKey
ALTER TABLE "solutions" ADD CONSTRAINT "solutions_channelId_fkey" FOREIGN KEY ("channelId") REFERENCES "channels"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cases" ADD CONSTRAINT "cases_targetSolutionId_fkey" FOREIGN KEY ("targetSolutionId") REFERENCES "solutions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "news" ADD CONSTRAINT "news_relatedSolutionId_fkey" FOREIGN KEY ("relatedSolutionId") REFERENCES "solutions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sidebar_configs" ADD CONSTRAINT "sidebar_configs_contentId_fkey" FOREIGN KEY ("contentId") REFERENCES "solutions"("id") ON DELETE CASCADE ON UPDATE CASCADE;
