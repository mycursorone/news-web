"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const authMiddleware_1 = require("../../middleware/authMiddleware");
const prisma_1 = require("../../utils/prisma");
const sections_1 = require("../../utils/sections");
const router = (0, express_1.Router)();
router.use(authMiddleware_1.authMiddleware);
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
            prisma_1.prisma.case.findMany({
                where, skip: (page - 1) * limit, take: limit,
                orderBy: { createdAt: 'desc' },
                include: { targetSolution: { select: { id: true, title: true, slug: true } } },
            }),
            prisma_1.prisma.case.count({ where }),
        ]);
        res.json({ items, total, page, limit, totalPages: Math.ceil(total / limit) });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});
router.get('/:id', async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        const item = await prisma_1.prisma.case.findUnique({
            where: { id },
            include: { targetSolution: { select: { id: true, title: true, slug: true } } },
        });
        if (!item) {
            res.status(404).json({ error: 'Not found' });
            return;
        }
        const tagMaps = await prisma_1.prisma.contentTagMap.findMany({ where: { contentId: id, contentType: 'case' } });
        const tagIds = tagMaps.map(t => t.tagId);
        const tags = tagIds.length > 0 ? await prisma_1.prisma.filterTag.findMany({ where: { id: { in: tagIds } } }) : [];
        const images = await prisma_1.prisma.contentImage.findMany({
            where: { contentId: id, contentType: 'case' }, orderBy: { sortOrder: 'asc' },
        });
        res.json({ ...item, tags, tagIds, images });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});
;
router.post('/', async (req, res) => {
    const { title, slug, summary, contentHtml, outline, metaTitle, metaDescription, coverImage, status, publishedAt, targetSolutionId, tagIds, docxUrl, sections, faqJson, targetAudience } = req.body;
    if (!title || !slug || !targetSolutionId) {
        res.status(400).json({ error: 'title, slug, and targetSolutionId are required' });
        return;
    }
    const sectionData = (0, sections_1.processSections)(sections);
    try {
        const item = await prisma_1.prisma.case.create({
            data: {
                title, slug, summary,
                contentHtml: sectionData.contentHtml ?? contentHtml,
                outline: sectionData.outline ?? outline,
                sections: sectionData.sections ?? undefined,
                docxUrl: docxUrl || null,
                metaTitle, metaDescription,
                coverImage, status: status || 'draft',
                publishedAt: publishedAt ? new Date(publishedAt) : null,
                targetSolutionId: parseInt(targetSolutionId),
                faqJson: faqJson ?? undefined,
                targetAudience: targetAudience || null,
            },
        });
        if (tagIds?.length) {
            await prisma_1.prisma.contentTagMap.createMany({
                data: tagIds.map((tagId) => ({ contentId: item.id, tagId, contentType: 'case' })),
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
;
router.put('/:id', async (req, res) => {
    const id = parseInt(req.params.id);
    const { title, slug, summary, metaTitle, metaDescription, coverImage, status, publishedAt, targetSolutionId, tagIds, sections, faqJson, targetAudience } = req.body;
    if (!targetSolutionId) {
        res.status(400).json({ error: 'targetSolutionId is required' });
        return;
    }
    const sectionData = (0, sections_1.processSections)(sections);
    const contentData = {};
    if (sectionData.sections) {
        contentData.sections = sectionData.sections;
        contentData.contentHtml = sectionData.contentHtml;
        contentData.outline = sectionData.outline;
    }
    else {
        if ('contentHtml' in req.body)
            contentData.contentHtml = req.body.contentHtml;
        if ('outline' in req.body)
            contentData.outline = req.body.outline;
    }
    if ('docxUrl' in req.body)
        contentData.docxUrl = req.body.docxUrl ?? null;
    if ('faqJson' in req.body)
        contentData.faqJson = faqJson ?? null;
    if ('targetAudience' in req.body)
        contentData.targetAudience = targetAudience || null;
    try {
        await prisma_1.prisma.contentTagMap.deleteMany({ where: { contentId: id, contentType: 'case' } });
        const item = await prisma_1.prisma.case.update({
            where: { id },
            data: {
                title, slug, summary, ...contentData, metaTitle, metaDescription,
                coverImage, status, publishedAt: publishedAt ? new Date(publishedAt) : null,
                targetSolutionId: parseInt(targetSolutionId),
            },
        });
        if (tagIds?.length) {
            await prisma_1.prisma.contentTagMap.createMany({
                data: tagIds.map((tagId) => ({ contentId: id, tagId, contentType: 'case' })),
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
router.delete('/:id', async (req, res) => {
    const id = parseInt(req.params.id);
    try {
        await prisma_1.prisma.contentTagMap.deleteMany({ where: { contentId: id, contentType: 'case' } });
        await prisma_1.prisma.contentImage.deleteMany({ where: { contentId: id, contentType: 'case' } });
        await prisma_1.prisma.case.delete({ where: { id } });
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
//# sourceMappingURL=cases.js.map