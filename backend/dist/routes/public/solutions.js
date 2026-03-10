"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const prisma_1 = require("../../utils/prisma");
const router = (0, express_1.Router)();
/**
 * GET /api/solutions
 * Query: q, tags (comma-sep IDs), channel (slug), page, limit
 * AND logic for tags
 */
router.get('/', async (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const q = req.query.q;
    const channelSlug = req.query.channel;
    const tagsParam = req.query.tags;
    const tagIds = tagsParam ? tagsParam.split(',').map(Number).filter(Boolean) : [];
    try {
        let contentIds = null;
        if (tagIds.length > 0) {
            const result = await prisma_1.prisma.$queryRaw `
        SELECT content_id
        FROM content_tag_map
        WHERE tag_id = ANY(${tagIds}::int[])
          AND content_type = 'solution'
        GROUP BY content_id
        HAVING COUNT(DISTINCT tag_id) = ${tagIds.length}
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
        if (channelSlug)
            where.channel = { slug: channelSlug };
        if (contentIds !== null)
            where.id = { in: contentIds };
        const [items, total] = await Promise.all([
            prisma_1.prisma.solution.findMany({
                where,
                skip: (page - 1) * limit,
                take: limit,
                orderBy: { publishedAt: 'desc' },
                select: {
                    id: true, title: true, slug: true, summary: true,
                    coverImage: true, publishedAt: true, hits: true,
                    channel: { select: { name: true, slug: true } },
                },
            }),
            prisma_1.prisma.solution.count({ where }),
        ]);
        // Fetch tags for each item
        const itemsWithTags = await Promise.all(items.map(async (item) => {
            const tagMaps = await prisma_1.prisma.contentTagMap.findMany({
                where: { contentId: item.id, contentType: 'solution' },
            });
            const tIds = tagMaps.map(t => t.tagId);
            const tags = tIds.length > 0
                ? await prisma_1.prisma.filterTag.findMany({ where: { id: { in: tIds } } })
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
// GET /api/solutions/:slug
router.get('/:slug', async (req, res) => {
    try {
        const solution = await prisma_1.prisma.solution.findUnique({
            where: { slug: req.params.slug },
            include: {
                channel: true,
                sidebarConfig: true,
            },
        });
        if (!solution || solution.status !== 'published') {
            res.status(404).json({ error: 'Not found' });
            return;
        }
        await prisma_1.prisma.solution.update({ where: { id: solution.id }, data: { hits: { increment: 1 } } });
        // Tags
        const tagMaps = await prisma_1.prisma.contentTagMap.findMany({
            where: { contentId: solution.id, contentType: 'solution' },
        });
        const tagIds = tagMaps.map(t => t.tagId);
        const tags = tagIds.length > 0
            ? await prisma_1.prisma.filterTag.findMany({ where: { id: { in: tagIds } } })
            : [];
        // Images
        const images = await prisma_1.prisma.contentImage.findMany({
            where: { contentId: solution.id, contentType: 'solution' },
            orderBy: { sortOrder: 'asc' },
        });
        // Sidebar cases
        let sidebarCases = [];
        const caseLimit = solution.sidebarConfig?.caseLimit || 4;
        if (solution.sidebarConfig) {
            const config = solution.sidebarConfig;
            if (config.caseSortRule === 'manual' && config.caseManualIds.length > 0) {
                const cases = await prisma_1.prisma.case.findMany({
                    where: { id: { in: config.caseManualIds }, status: 'published' },
                    select: { id: true, title: true, slug: true, summary: true, coverImage: true },
                });
                sidebarCases = config.caseManualIds.map(id => cases.find(c => c.id === id)).filter(Boolean);
            }
            else if (config.caseSortRule === 'hits') {
                sidebarCases = await prisma_1.prisma.case.findMany({
                    where: { targetSolutionId: solution.id, status: 'published' },
                    orderBy: { hits: 'desc' }, take: caseLimit,
                    select: { id: true, title: true, slug: true, summary: true, coverImage: true },
                });
            }
            else {
                sidebarCases = await prisma_1.prisma.case.findMany({
                    where: { targetSolutionId: solution.id, status: 'published' },
                    orderBy: { publishedAt: 'desc' }, take: caseLimit,
                    select: { id: true, title: true, slug: true, summary: true, coverImage: true },
                });
            }
        }
        else {
            sidebarCases = await prisma_1.prisma.case.findMany({
                where: { targetSolutionId: solution.id, status: 'published' },
                orderBy: { publishedAt: 'desc' }, take: caseLimit,
                select: { id: true, title: true, slug: true, summary: true, coverImage: true },
            });
        }
        // Phase 55: Sidebar products (from productManualIds config)
        let sidebarProducts = [];
        const sidebarConfig55 = solution.sidebarConfig;
        if (sidebarConfig55) {
            const productManualIds = sidebarConfig55.productManualIds || [];
            const productLimit = sidebarConfig55.productLimit ?? 4;
            if (productManualIds.length > 0) {
                const products = await prisma_1.prisma.product.findMany({
                    where: { id: { in: productManualIds }, status: 'published' },
                    select: { id: true, name: true, model: true, slug: true, summary: true, coverImage: true },
                });
                sidebarProducts = productManualIds.map(id => products.find(p => p.id === id)).filter(Boolean);
            }
            else if (sidebarConfig55.productSortRule === 'latest') {
                sidebarProducts = await prisma_1.prisma.product.findMany({
                    where: { status: 'published' },
                    orderBy: { publishedAt: 'desc' },
                    take: productLimit,
                    select: { id: true, name: true, model: true, slug: true, summary: true, coverImage: true },
                });
            }
        }
        // Phase 55: Related solutions (from solutionManualIds config; Phase 56 Bug A: fallback = global latest)
        let relatedSolutions = [];
        const solutionManualIds = sidebarConfig55?.solutionManualIds || [];
        const solutionLimit = sidebarConfig55?.solutionLimit ?? 4;
        if (solutionManualIds.length > 0) {
            const sols = await prisma_1.prisma.solution.findMany({
                where: { id: { in: solutionManualIds }, status: 'published' },
                select: {
                    id: true, title: true, slug: true, summary: true,
                    coverImage: true,
                    channel: { select: { name: true, slug: true } },
                },
            });
            relatedSolutions = solutionManualIds.map(id => sols.find(s => s.id === id)).filter(Boolean);
        }
        else {
            // Phase 56 Bug A fix: fallback to same-channel first, else global latest (never return empty)
            let fallback = [];
            if (solution.channelId) {
                fallback = await prisma_1.prisma.solution.findMany({
                    where: { channelId: solution.channelId, id: { not: solution.id }, status: 'published' },
                    orderBy: { publishedAt: 'desc' },
                    take: solutionLimit,
                    select: {
                        id: true, title: true, slug: true, summary: true, coverImage: true,
                        channel: { select: { name: true, slug: true } }
                    },
                });
            }
            if (fallback.length === 0) {
                // Global latest — guaranteed to show something
                fallback = await prisma_1.prisma.solution.findMany({
                    where: { status: 'published', id: { not: solution.id } },
                    orderBy: { publishedAt: 'desc' },
                    take: solutionLimit,
                    select: {
                        id: true, title: true, slug: true, summary: true, coverImage: true,
                        channel: { select: { name: true, slug: true } }
                    },
                });
            }
            relatedSolutions = fallback;
        }
        // Sidebar news (kept for back-compat)
        const newsLimit = solution.sidebarConfig?.newsLimit || 4;
        const newsSortRule = solution.sidebarConfig?.newsSortRule || 'latest';
        const sidebarNews = await prisma_1.prisma.news.findMany({
            where: { relatedSolutionId: solution.id, status: 'published' },
            orderBy: newsSortRule === 'hits' ? { hits: 'desc' } : { publishedAt: 'desc' },
            take: newsLimit,
            select: { id: true, title: true, slug: true, summary: true, coverImage: true, publishedAt: true },
        });
        // SEO: Precise Mapping for this page
        const pagePath = `/solutions/${solution.slug}`;
        const entityMaps = await prisma_1.prisma.seoEntityMap.findMany({
            where: { targetUrl: pagePath },
            include: { asset: true }
        });
        const mergedFaqs = [...(Array.isArray(solution.faqJson) ? solution.faqJson : [])];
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
        const outputSolution = {
            ...solution,
            faqJson: mergedFaqs,
            mappedAssets: additionalAssets
        };
        res.json({ ...outputSolution, tags, images, sidebarCases, sidebarProducts, sidebarNews, relatedSolutions });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});
exports.default = router;
//# sourceMappingURL=solutions.js.map