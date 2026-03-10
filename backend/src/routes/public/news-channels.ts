import { Router, Request, Response } from 'express';
import { prisma } from '../../utils/prisma';

const router = Router();

// GET / — 返回树状分类列表
router.get('/', async (_req: Request, res: Response) => {
    try {
        const channels = await prisma.newsChannel.findMany({
            orderBy: { sortOrder: 'asc' },
            include: {
                children: {
                    orderBy: { sortOrder: 'asc' },
                },
                _count: { select: { news: true } },
            },
        });

        // 只返回顶层（parentId == null），子级已通过 include 自动嵌套
        const tree = channels
            .filter(c => c.parentId === null)
            .map(c => ({
                id: c.id,
                name: c.name,
                slug: c.slug,
                sortOrder: c.sortOrder,
                newsCount: c._count.news,
                children: c.children.map(child => ({
                    id: child.id,
                    name: child.name,
                    slug: child.slug,
                    sortOrder: child.sortOrder,
                })),
            }));

        res.json(tree);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

export default router;
