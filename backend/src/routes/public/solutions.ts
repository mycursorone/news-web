import { Router, Request, Response } from 'express';
import { prisma } from '../../utils/prisma';

const router = Router();

/**
 * GET /api/solutions
 * Query: q, tags (comma-sep IDs), channel (slug), page, limit
 * AND logic for tags
 */
router.get('/', async (req: Request, res: Response) => {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 12;
    const q = req.query.q as string;
    const channelSlug = req.query.channel as string;
    const tagsParam = req.query.tags as string;
    const tagIds = tagsParam ? tagsParam.split(',').map(Number).filter(Boolean) : [];

    try {
        let contentIds: number[] | null = null;

        if (tagIds.length > 0) {
            const result = await prisma.$queryRaw<{ content_id: number }[]>`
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

        const where: Record<string, unknown> = { status: 'published' };
        if (q) where.OR = [
            { title: { contains: q, mode: 'insensitive' } },
            { summary: { contains: q, mode: 'insensitive' } },
        ];
        if (channelSlug) where.channel = { slug: channelSlug };
        if (contentIds !== null) where.id = { in: contentIds };

        const [items, total] = await Promise.all([
            prisma.solution.findMany({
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
            prisma.solution.count({ where }),
        ]);

        // Fetch tags for each item
        const itemsWithTags = await Promise.all(items.map(async (item) => {
            const tagMaps = await prisma.contentTagMap.findMany({
                where: { contentId: item.id, contentType: 'solution' },
            });
            const tIds = tagMaps.map(t => t.tagId);
            const tags = tIds.length > 0
                ? await prisma.filterTag.findMany({ where: { id: { in: tIds } } })
                : [];
            return { ...item, tags };
        }));

        res.json({ items: itemsWithTags, total, page, limit, totalPages: Math.ceil(total / limit) });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// GET /api/solutions/:slug
router.get('/:slug', async (req: Request, res: Response) => {
    try {
        const solution = await prisma.solution.findUnique({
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

        await prisma.solution.update({ where: { id: solution.id }, data: { hits: { increment: 1 } } });

        // Tags
        const tagMaps = await prisma.contentTagMap.findMany({
            where: { contentId: solution.id, contentType: 'solution' },
        });
        const tagIds = tagMaps.map(t => t.tagId);
        const tags = tagIds.length > 0
            ? await prisma.filterTag.findMany({ where: { id: { in: tagIds } } })
            : [];

        // Images
        const images = await prisma.contentImage.findMany({
            where: { contentId: solution.id, contentType: 'solution' },
            orderBy: { sortOrder: 'asc' },
        });

        // Sidebar cases
        let sidebarCases: unknown[] = [];
        const caseLimit = solution.sidebarConfig?.caseLimit || 4;
        if (solution.sidebarConfig) {
            const config = solution.sidebarConfig;
            if (config.caseSortRule === 'manual' && config.caseManualIds.length > 0) {
                const cases = await prisma.case.findMany({
                    where: { id: { in: config.caseManualIds }, status: 'published' },
                    select: { id: true, title: true, slug: true, summary: true, coverImage: true },
                });
                sidebarCases = config.caseManualIds.map(id => cases.find(c => c.id === id)).filter(Boolean);
            } else if (config.caseSortRule === 'hits') {
                sidebarCases = await prisma.case.findMany({
                    where: { targetSolutionId: solution.id, status: 'published' },
                    orderBy: { hits: 'desc' }, take: caseLimit,
                    select: { id: true, title: true, slug: true, summary: true, coverImage: true },
                });
            } else {
                sidebarCases = await prisma.case.findMany({
                    where: { targetSolutionId: solution.id, status: 'published' },
                    orderBy: { publishedAt: 'desc' }, take: caseLimit,
                    select: { id: true, title: true, slug: true, summary: true, coverImage: true },
                });
            }
        } else {
            sidebarCases = await prisma.case.findMany({
                where: { targetSolutionId: solution.id, status: 'published' },
                orderBy: { publishedAt: 'desc' }, take: caseLimit,
                select: { id: true, title: true, slug: true, summary: true, coverImage: true },
            });
        }

        // Phase 55: Sidebar products (from productManualIds config)
        let sidebarProducts: unknown[] = [];
        const sidebarConfig55 = solution.sidebarConfig as any;
        if (sidebarConfig55) {
            const productManualIds: number[] = sidebarConfig55.productManualIds || [];
            const productLimit: number = sidebarConfig55.productLimit ?? 4;
            if (productManualIds.length > 0) {
                const products = await prisma.product.findMany({
                    where: { id: { in: productManualIds }, status: 'published' },
                    select: { id: true, name: true, model: true, slug: true, summary: true, coverImage: true },
                });
                sidebarProducts = productManualIds.map(id => products.find(p => p.id === id)).filter(Boolean);
            } else if (sidebarConfig55.productSortRule === 'latest') {
                sidebarProducts = await prisma.product.findMany({
                    where: { status: 'published' },
                    orderBy: { publishedAt: 'desc' },
                    take: productLimit,
                    select: { id: true, name: true, model: true, slug: true, summary: true, coverImage: true },
                });
            }
        }

        // Phase 55: Related solutions (from solutionManualIds config; Phase 56 Bug A: fallback = global latest)
        let relatedSolutions: unknown[] = [];
        const solutionManualIds: number[] = sidebarConfig55?.solutionManualIds || [];
        const solutionLimit: number = sidebarConfig55?.solutionLimit ?? 4;
        if (solutionManualIds.length > 0) {
            const sols = await prisma.solution.findMany({
                where: { id: { in: solutionManualIds }, status: 'published' },
                select: {
                    id: true, title: true, slug: true, summary: true,
                    coverImage: true,
                    channel: { select: { name: true, slug: true } },
                },
            });
            relatedSolutions = solutionManualIds.map(id => sols.find(s => s.id === id)).filter(Boolean);
        } else {
            // Phase 56 Bug A fix: fallback to same-channel first, else global latest (never return empty)
            let fallback: unknown[] = [];
            if (solution.channelId) {
                fallback = await prisma.solution.findMany({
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
                fallback = await prisma.solution.findMany({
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
        const sidebarNews = await prisma.news.findMany({
            where: { relatedSolutionId: solution.id, status: 'published' },
            orderBy: newsSortRule === 'hits' ? { hits: 'desc' } : { publishedAt: 'desc' },
            take: newsLimit,
            select: { id: true, title: true, slug: true, summary: true, coverImage: true, publishedAt: true },
        });

        // SEO: Precise Mapping for this page
        const pagePath = `/solutions/${solution.slug}`;
        const entityMaps = await prisma.seoEntityMap.findMany({
            where: { targetUrl: pagePath },
            include: { asset: true }
        });

        const mergedFaqs = [...(Array.isArray(solution.faqJson) ? solution.faqJson as any[] : [])];
        const additionalAssets: any[] = [];

        entityMaps.forEach(map => {
            if (!map.asset.isActive) return;
            if (map.asset.type === 'FAQPage' && Array.isArray(map.asset.content)) {
                mergedFaqs.push(...(map.asset.content as any[]));
            } else {
                additionalAssets.push(map.asset);
            }
        });

        const outputSolution = {
            ...solution,
            faqJson: mergedFaqs,
            mappedAssets: additionalAssets
        };

        res.json({ ...outputSolution, tags, images, sidebarCases, sidebarProducts, sidebarNews, relatedSolutions });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

export default router;
