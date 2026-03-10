"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const authMiddleware_1 = require("../../middleware/authMiddleware");
const prisma_1 = require("../../utils/prisma");
const sections_1 = require("../../utils/sections");
const router = (0, express_1.Router)();
router.use(authMiddleware_1.authMiddleware);
// GET /api/admin/solutions?page=1&limit=20&q=keyword&status=published
router.get('/', async (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const q = req.query.q;
    const status = req.query.status;
    const where = {};
    if (q)
        where.OR = [
            { title: { contains: q, mode: 'insensitive' } },
            { summary: { contains: q, mode: 'insensitive' } },
        ];
    if (status)
        where.status = status;
    try {
        const [items, total] = await Promise.all([
            prisma_1.prisma.solution.findMany({
                where,
                skip: (page - 1) * limit,
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: { channel: { select: { name: true, slug: true } } },
            }),
            prisma_1.prisma.solution.count({ where }),
        ]);
        // Fetch tags for each item
        const itemsWithTags = await Promise.all(items.map(async (item) => {
            const tagMaps = await prisma_1.prisma.contentTagMap.findMany({
                where: { contentId: item.id, contentType: 'solution' },
            });
            const tagIds = tagMaps.map(t => t.tagId);
            const tags = tagIds.length > 0
                ? await prisma_1.prisma.filterTag.findMany({ where: { id: { in: tagIds } } })
                : [];
            return { ...item, tags };
        }));
        res.json({ items: itemsWithTags, total, page, limit, totalPages: Math.ceil(total / limit) });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});
// GET /api/admin/solutions/:id
router.get('/:id', async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        const item = await prisma_1.prisma.solution.findUnique({
            where: { id },
            include: {
                channel: true,
                sidebarConfig: true,
            },
        });
        if (!item) {
            res.status(404).json({ error: 'Not found' });
            return;
        }
        // Fetch tags
        const tagMaps = await prisma_1.prisma.contentTagMap.findMany({
            where: { contentId: id, contentType: 'solution' },
        });
        const tagIds = tagMaps.map(t => t.tagId);
        const tags = tagIds.length > 0
            ? await prisma_1.prisma.filterTag.findMany({ where: { id: { in: tagIds } } })
            : [];
        // Fetch images
        const images = await prisma_1.prisma.contentImage.findMany({
            where: { contentId: id, contentType: 'solution' },
            orderBy: { sortOrder: 'asc' },
        });
        res.json({ ...item, tags, tagIds, images });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});
// POST /api/admin/solutions
router.post('/', async (req, res) => {
    const { title, slug, summary, contentHtml, outline, metaTitle, metaDescription, targetAudience, faqJson, coverImage, status, publishedAt, channelId, tagIds, docxUrl, sections } = req.body;
    if (!title || !slug) {
        res.status(400).json({ error: 'title and slug are required' });
        return;
    }
    // 如果传了 sections，自动生成 contentHtml 和 outline
    const sectionData = (0, sections_1.processSections)(sections);
    try {
        const item = await prisma_1.prisma.solution.create({
            data: {
                title, slug, summary,
                // sections 优先：有 sections 时用自动生成的值，否则用直传的值
                contentHtml: sectionData.contentHtml ?? contentHtml,
                outline: sectionData.outline ?? outline,
                sections: sectionData.sections ?? undefined,
                docxUrl: docxUrl || null,
                metaTitle, metaDescription,
                targetAudience, faqJson,
                coverImage, status: status || 'draft',
                publishedAt: publishedAt ? new Date(publishedAt) : null,
                channelId: channelId || null,
            },
        });
        // Create tag maps
        if (tagIds?.length) {
            await prisma_1.prisma.contentTagMap.createMany({
                data: tagIds.map((tagId) => ({
                    contentId: item.id,
                    tagId,
                    contentType: 'solution',
                })),
            });
        }
        res.status(201).json(item);
    }
    catch (err) {
        if (err.code === 'P2002') {
            res.status(409).json({ error: 'Slug already exists' });
            return;
        }
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});
// PUT /api/admin/solutions/:id
router.put('/:id', async (req, res) => {
    const id = parseInt(req.params.id);
    const { title, slug, summary, metaTitle, metaDescription, targetAudience, faqJson, coverImage, status, publishedAt, channelId, tagIds, sections } = req.body;
    // 如果传了 sections，自动生成 contentHtml 和 outline
    const sectionData = (0, sections_1.processSections)(sections);
    // contentHtml、docxUrl、outline 仅在请求 body 中明确包含时才更新
    const contentData = {};
    if (sectionData.sections) {
        // sections 模式：自动覆盖 contentHtml、outline、sections
        contentData.sections = sectionData.sections;
        contentData.contentHtml = sectionData.contentHtml;
        contentData.outline = sectionData.outline;
    }
    else {
        // 兼容旧模式：直传 contentHtml/outline
        if ('contentHtml' in req.body)
            contentData.contentHtml = req.body.contentHtml;
        if ('outline' in req.body)
            contentData.outline = req.body.outline;
    }
    if ('docxUrl' in req.body)
        contentData.docxUrl = req.body.docxUrl ?? null;
    try {
        // Update tags: delete old, insert new
        await prisma_1.prisma.contentTagMap.deleteMany({
            where: { contentId: id, contentType: 'solution' },
        });
        const item = await prisma_1.prisma.solution.update({
            where: { id },
            data: {
                title, slug, summary, ...contentData, metaTitle, metaDescription,
                targetAudience, faqJson,
                coverImage, status,
                publishedAt: publishedAt ? new Date(publishedAt) : null,
                channelId: channelId || null,
            },
        });
        if (tagIds?.length) {
            await prisma_1.prisma.contentTagMap.createMany({
                data: tagIds.map((tagId) => ({
                    contentId: id,
                    tagId,
                    contentType: 'solution',
                })),
            });
        }
        res.json(item);
    }
    catch (err) {
        if (err.code === 'P2025') {
            res.status(404).json({ error: 'Not found' });
            return;
        }
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});
// DELETE /api/admin/solutions/:id
router.delete('/:id', async (req, res) => {
    const id = parseInt(req.params.id);
    try {
        await prisma_1.prisma.contentTagMap.deleteMany({ where: { contentId: id, contentType: 'solution' } });
        await prisma_1.prisma.contentImage.deleteMany({ where: { contentId: id, contentType: 'solution' } });
        await prisma_1.prisma.solution.delete({ where: { id } });
        res.json({ success: true });
    }
    catch (err) {
        if (err.code === 'P2025') {
            res.status(404).json({ error: 'Not found' });
            return;
        }
        res.status(500).json({ error: 'Server error' });
    }
});
exports.default = router;
//# sourceMappingURL=solutions.js.map