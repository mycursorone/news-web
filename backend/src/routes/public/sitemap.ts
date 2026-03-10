import { Router, Request, Response } from 'express';
import { SitemapStream, streamToPromise } from 'sitemap';
import { Readable } from 'stream';
import { prisma } from '../../utils/prisma';

const router = Router();
const BASE_URL = process.env.SITE_URL || 'http://192.168.3.6:3000';

// GET /api/sitemap — returns sitemap.xml
router.get('/', async (_req: Request, res: Response) => {
    try {
        const [solutions, cases, news] = await Promise.all([
            prisma.solution.findMany({
                where: { status: 'published' },
                select: { slug: true, updatedAt: true },
            }),
            prisma.case.findMany({
                where: { status: 'published' },
                select: { slug: true, updatedAt: true },
            }),
            prisma.news.findMany({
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

        const stream = new SitemapStream({ hostname: BASE_URL });
        const data = await streamToPromise(Readable.from(links).pipe(stream));

        res.header('Content-Type', 'application/xml');
        res.send(data.toString());
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to generate sitemap' });
    }
});

export default router;
