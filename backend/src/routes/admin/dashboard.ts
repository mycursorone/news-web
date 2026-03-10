import { Router, Response } from 'express';
import { authMiddleware, AuthRequest } from '../../middleware/authMiddleware';
import { prisma } from '../../utils/prisma';

const router = Router();
router.use(authMiddleware);

// GET /api/admin/dashboard
router.get('/', async (_req: AuthRequest, res: Response) => {
    try {
        const [solutionCount, caseCount, newsCount, channelCount] = await Promise.all([
            prisma.solution.count(),
            prisma.case.count(),
            prisma.news.count(),
            prisma.channel.count(),
        ]);

        const [publishedSolutions, publishedCases, publishedNews] = await Promise.all([
            prisma.solution.count({ where: { status: 'published' } }),
            prisma.case.count({ where: { status: 'published' } }),
            prisma.news.count({ where: { status: 'published' } }),
        ]);

        const recentSolutions = await prisma.solution.findMany({
            take: 5,
            orderBy: { createdAt: 'desc' },
            select: { id: true, title: true, status: true, createdAt: true },
        });

        const recentCases = await prisma.case.findMany({
            take: 5,
            orderBy: { createdAt: 'desc' },
            select: { id: true, title: true, status: true, createdAt: true },
        });

        const recentNews = await prisma.news.findMany({
            take: 5,
            orderBy: { createdAt: 'desc' },
            select: { id: true, title: true, status: true, createdAt: true },
        });

        res.json({
            stats: {
                solutions: { total: solutionCount, published: publishedSolutions, draft: solutionCount - publishedSolutions },
                cases: { total: caseCount, published: publishedCases, draft: caseCount - publishedCases },
                news: { total: newsCount, published: publishedNews, draft: newsCount - publishedNews },
                channels: channelCount,
            },
            recent: { solutions: recentSolutions, cases: recentCases, news: recentNews },
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

export default router;
