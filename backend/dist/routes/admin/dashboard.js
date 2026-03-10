"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const authMiddleware_1 = require("../../middleware/authMiddleware");
const prisma_1 = require("../../utils/prisma");
const router = (0, express_1.Router)();
router.use(authMiddleware_1.authMiddleware);
// GET /api/admin/dashboard
router.get('/', async (_req, res) => {
    try {
        const [solutionCount, caseCount, newsCount, channelCount] = await Promise.all([
            prisma_1.prisma.solution.count(),
            prisma_1.prisma.case.count(),
            prisma_1.prisma.news.count(),
            prisma_1.prisma.channel.count(),
        ]);
        const [publishedSolutions, publishedCases, publishedNews] = await Promise.all([
            prisma_1.prisma.solution.count({ where: { status: 'published' } }),
            prisma_1.prisma.case.count({ where: { status: 'published' } }),
            prisma_1.prisma.news.count({ where: { status: 'published' } }),
        ]);
        const recentSolutions = await prisma_1.prisma.solution.findMany({
            take: 5,
            orderBy: { createdAt: 'desc' },
            select: { id: true, title: true, status: true, createdAt: true },
        });
        const recentCases = await prisma_1.prisma.case.findMany({
            take: 5,
            orderBy: { createdAt: 'desc' },
            select: { id: true, title: true, status: true, createdAt: true },
        });
        const recentNews = await prisma_1.prisma.news.findMany({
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
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});
exports.default = router;
//# sourceMappingURL=dashboard.js.map