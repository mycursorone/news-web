"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const prisma_1 = require("../../utils/prisma");
const router = (0, express_1.Router)();
router.get('/', async (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const q = req.query.q;
    const channel = req.query.channel;
    const tagsParam = req.query.tags;
    const tagIds = tagsParam ? tagsParam.split(',').map(Number).filter(Boolean) : [];
    try {
        let contentIds = null;
        if (tagIds.length > 0) {
            const result = await prisma_1.prisma.$queryRaw `
        SELECT content_id FROM content_tag_map
        WHERE tag_id = ANY(${tagIds}::int[]) AND content_type = 'case'
        GROUP BY content_id HAVING COUNT(DISTINCT tag_id) = ${tagIds.length}
      `;
            contentIds = result.map(r => r.content_id);
            if (contentIds.length === 0) {
                res.json({ items: [], total: 0, page, limit, totalPages: 0 });
                return;
            }
        }
        const where = { status: 'published' };
        if (q)
            where.OR = [
                { title: { contains: q, mode: 'insensitive' } },
                { summary: { contains: q, mode: 'insensitive' } },
            ];
        if (channel) {
            where.targetSolution = {
                channel: { slug: channel }
            };
        }
        if (contentIds !== null)
            where.id = { in: contentIds };
        const [items, total] = await Promise.all([
            prisma_1.prisma.case.findMany({
                where, skip: (page - 1) * limit, take: limit,
                orderBy: { publishedAt: 'desc' },
                select: {
                    id: true, title: true, slug: true, summary: true,
                    coverImage: true, publishedAt: true, hits: true,
                    targetSolution: { select: { id: true, title: true, slug: true } },
                },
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
router.get('/:slug', async (req, res) => {
    try {
        const item = await prisma_1.prisma.case.findUnique({
            where: { slug: req.params.slug },
            include: {
                targetSolution: {
                    select: { id: true, title: true, slug: true, summary: true, coverImage: true },
                },
                sidebarConfig: true,
            },
        });
        if (!item || item.status !== 'published') {
            res.status(404).json({ error: 'Not found' });
            return;
        }
        await prisma_1.prisma.case.update({ where: { id: item.id }, data: { hits: { increment: 1 } } });
        const tagMaps = await prisma_1.prisma.contentTagMap.findMany({ where: { contentId: item.id, contentType: 'case' } });
        const tagIds = tagMaps.map(t => t.tagId);
        const tags = tagIds.length > 0 ? await prisma_1.prisma.filterTag.findMany({ where: { id: { in: tagIds } } }) : [];
        const images = await prisma_1.prisma.contentImage.findMany({
            where: { contentId: item.id, contentType: 'case' }, orderBy: { sortOrder: 'asc' },
        });
        // ── Sidebar Data ──────────────────────────────────────────────────────
        const cfg = item.sidebarConfig;
        // 右上：案例列表（同解决方案下的其他案例，fallback 全局最新）
        const caseLimit = cfg?.caseLimit ?? 4;
        const caseManualIds = cfg?.caseManualIds ?? [];
        let sidebarCases = [];
        if (cfg?.caseSortRule === 'manual' && caseManualIds.length > 0) {
            const rows = await prisma_1.prisma.case.findMany({
                where: { id: { in: caseManualIds }, status: 'published' },
                select: { id: true, title: true, slug: true, coverImage: true, publishedAt: true },
                take: caseLimit,
            });
            // preserve manual order
            sidebarCases = caseManualIds
                .map(id => rows.find(r => r.id === id))
                .filter(Boolean);
        }
        else {
            sidebarCases = await prisma_1.prisma.case.findMany({
                where: { status: 'published', id: { not: item.id }, targetSolutionId: item.targetSolutionId },
                orderBy: { publishedAt: 'desc' },
                select: { id: true, title: true, slug: true, coverImage: true, publishedAt: true },
                take: caseLimit,
            });
            // fallback: if not enough, fill from global
            if (sidebarCases.length < caseLimit) {
                const existingIds = [item.id, ...sidebarCases.map(c => c.id)];
                const extra = await prisma_1.prisma.case.findMany({
                    where: { status: 'published', id: { notIn: existingIds } },
                    orderBy: { publishedAt: 'desc' },
                    select: { id: true, title: true, slug: true, coverImage: true, publishedAt: true },
                    take: caseLimit - sidebarCases.length,
                });
                sidebarCases = [...sidebarCases, ...extra];
            }
        }
        // 右下左：解决方案列表
        const solutionLimit = cfg?.solutionLimit ?? 3;
        const solutionManualIds = cfg?.solutionManualIds ?? [];
        let sidebarSolutions = [];
        if (cfg?.solutionSortRule === 'manual' && solutionManualIds.length > 0) {
            const rows = await prisma_1.prisma.solution.findMany({
                where: { id: { in: solutionManualIds }, status: 'published' },
                select: { id: true, title: true, slug: true, coverImage: true },
                take: solutionLimit,
            });
            sidebarSolutions = solutionManualIds
                .map(id => rows.find(r => r.id === id))
                .filter(Boolean);
        }
        else {
            // Default: current solution + channel-mates
            const channelSolutions = await prisma_1.prisma.solution.findMany({
                where: { status: 'published', channelId: item.targetSolution?.channelId },
                orderBy: { publishedAt: 'desc' },
                select: { id: true, title: true, slug: true, coverImage: true },
                take: solutionLimit,
            });
            sidebarSolutions = channelSolutions;
            if (sidebarSolutions.length === 0) {
                sidebarSolutions = await prisma_1.prisma.solution.findMany({
                    where: { status: 'published' },
                    orderBy: { publishedAt: 'desc' },
                    select: { id: true, title: true, slug: true, coverImage: true },
                    take: solutionLimit,
                });
            }
        }
        // 右下右：产品列表
        const productLimit = cfg?.productLimit ?? 3;
        const productManualIds = cfg?.productManualIds ?? [];
        let sidebarProducts = [];
        if (productManualIds.length > 0) {
            const rows = await prisma_1.prisma.product.findMany({
                where: { id: { in: productManualIds }, status: 'published' },
                select: { id: true, name: true, model: true, slug: true, coverImage: true },
                take: productLimit,
            });
            sidebarProducts = productManualIds
                .map(id => rows.find(r => r.id === id))
                .filter(Boolean);
        }
        else {
            sidebarProducts = await prisma_1.prisma.product.findMany({
                where: { status: 'published' },
                orderBy: { createdAt: 'desc' },
                select: { id: true, name: true, model: true, slug: true, coverImage: true },
                take: productLimit,
            });
        }
        // ─────────────────────────────────────────────────────────────────────
        // 1. Fetch global-asset SEO
        const pagePath = `/cases/${item.slug}`;
        const entityMaps = await prisma_1.prisma.seoEntityMap.findMany({
            where: { targetUrl: pagePath },
            include: { asset: true }
        });
        // 2. Merge Data: global-asset FAQs + article's own faqJson
        const mergedFaqs = [];
        const additionalAssets = [];
        entityMaps.forEach(map => {
            if (!map.asset.isActive)
                return;
            if (map.asset.type === 'FAQPage' && Array.isArray(map.asset.content)) {
                mergedFaqs.push(...map.asset.content);
            }
            else {
                additionalAssets.push(map.asset);
            }
        });
        // Merge article's own faqJson (from editor) into the FAQ list
        if (Array.isArray(item.faqJson) && item.faqJson.length > 0) {
            mergedFaqs.push(...item.faqJson);
        }
        res.json({
            ...item,
            tags, images,
            faqJson: mergedFaqs, additionalAssets,
            sidebarCases, sidebarSolutions, sidebarProducts,
        });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});
exports.default = router;
//# sourceMappingURL=cases.js.map