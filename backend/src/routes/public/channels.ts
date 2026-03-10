import { Router, Request, Response } from 'express';
import { prisma } from '../../utils/prisma';

const router = Router();

// GET /api/channels — all channels ordered by sortOrder
router.get('/', async (_req: Request, res: Response) => {
    try {
        const items = await prisma.channel.findMany({
            orderBy: { sortOrder: 'asc' },
            include: {
                _count: { select: { solutions: { where: { status: 'published' } } } },
            },
        });
        res.json(items);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// GET /api/channels/:slug
router.get('/:slug', async (req: Request, res: Response) => {
    try {
        const item = await prisma.channel.findUnique({
            where: { slug: req.params.slug },
            include: {
                solutions: {
                    where: { status: 'published' },
                    orderBy: { publishedAt: 'desc' },
                    select: { id: true, title: true, slug: true, summary: true, coverImage: true },
                },
            },
        });
        if (!item) { res.status(404).json({ error: 'Not found' }); return; }
        res.json(item);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

export default router;
