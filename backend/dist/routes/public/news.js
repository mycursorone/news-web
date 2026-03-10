"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const prisma_1 = require("../../utils/prisma");
const router = (0, express_1.Router)();
router.get('/', async (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const q = req.query.q;
    const channelSlug = req.query.channel;
    const sort = req.query.sort; // 'hits' | default 'publishedAt'
    const where = { status: 'published' };
    if (q)
        where.OR = [
            { title: { contains: q, mode: 'insensitive' } },
            { summary: { contains: q, mode: 'insensitive' } },
        ];
    // Channel filter: match slug on parent OR child channel
    if (channelSlug) {
        const channel = await prisma_1.prisma.newsChannel.findUnique({
            where: { slug: channelSlug },
            include: { children: { select: { id: true } } },
        });
        if (channel) {
            // If parent channel, include all children IDs
            const channelIds = [channel.id, ...channel.children.map(c => c.id)];
            where.newsChannelId = { in: channelIds };
        }
    }
    const orderBy = sort === 'hits' ? { hits: 'desc' } : { publishedAt: 'desc' };
    try {
        const [items, total] = await Promise.all([
            prisma_1.prisma.news.findMany({
                where, skip: (page - 1) * limit, take: limit,
                orderBy,
                select: {
                    id: true, title: true, slug: true, summary: true,
                    coverImage: true, publishedAt: true, hits: true,
                    relatedSolution: { select: { id: true, title: true, slug: true } },
                    newsChannel: { select: { id: true, name: true, slug: true } },
                },
            }),
            prisma_1.prisma.news.count({ where }),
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
        const item = await prisma_1.prisma.news.findUnique({
            where: { slug: req.params.slug },
            include: {
                relatedSolution: {
                    select: { id: true, title: true, slug: true, summary: true, coverImage: true },
                },
                newsChannel: {
                    select: { id: true, name: true, slug: true },
                },
            },
        });
        if (!item || item.status !== 'published') {
            res.status(404).json({ error: 'Not found' });
            return;
        }
        await prisma_1.prisma.news.update({ where: { id: item.id }, data: { hits: { increment: 1 } } });
        const images = await prisma_1.prisma.contentImage.findMany({
            where: { contentId: item.id, contentType: 'news' }, orderBy: { sortOrder: 'asc' },
        });
        // 1. Precise Mapping: Fetch implicitly assigned global assets for this page
        const pagePath = `/news/${item.slug}`;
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
        res.json({ ...item, images, faqJson: mergedFaqs, additionalAssets });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});
exports.default = router;
//# sourceMappingURL=news.js.map