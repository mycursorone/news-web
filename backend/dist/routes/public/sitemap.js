"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const sitemap_1 = require("sitemap");
const stream_1 = require("stream");
const prisma_1 = require("../../utils/prisma");
const router = (0, express_1.Router)();
const BASE_URL = process.env.SITE_URL || 'http://192.168.3.6:3000';
// GET /api/sitemap — returns sitemap.xml
router.get('/', async (_req, res) => {
    try {
        const [solutions, cases, news] = await Promise.all([
            prisma_1.prisma.solution.findMany({
                where: { status: 'published' },
                select: { slug: true, updatedAt: true },
            }),
            prisma_1.prisma.case.findMany({
                where: { status: 'published' },
                select: { slug: true, updatedAt: true },
            }),
            prisma_1.prisma.news.findMany({
                where: { status: 'published' },
                select: { slug: true, updatedAt: true },
            }),
        ]);
        const links = [
            { url: '/', changefreq: 'weekly', priority: 1.0 },
            { url: '/solutions', changefreq: 'daily', priority: 0.9 },
            { url: '/cases', changefreq: 'weekly', priority: 0.8 },
            { url: '/news', changefreq: 'daily', priority: 0.8 },
            ...solutions.map(s => ({
                url: `/solutions/${s.slug}`,
                changefreq: 'weekly',
                priority: 0.9,
                lastmod: s.updatedAt.toISOString(),
            })),
            ...cases.map(c => ({
                url: `/cases/${c.slug}`,
                changefreq: 'monthly',
                priority: 0.7,
                lastmod: c.updatedAt.toISOString(),
            })),
            ...news.map(n => ({
                url: `/news/${n.slug}`,
                changefreq: 'weekly',
                priority: 0.7,
                lastmod: n.updatedAt.toISOString(),
            })),
        ];
        const stream = new sitemap_1.SitemapStream({ hostname: BASE_URL });
        const data = await (0, sitemap_1.streamToPromise)(stream_1.Readable.from(links).pipe(stream));
        res.header('Content-Type', 'application/xml');
        res.send(data.toString());
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to generate sitemap' });
    }
});
exports.default = router;
//# sourceMappingURL=sitemap.js.map