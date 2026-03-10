import { Router, Request, Response } from 'express';
import { authMiddleware } from '../../middleware/authMiddleware';
import { prisma } from '../../utils/prisma';

const router = Router();
router.use(authMiddleware);

// GET / — list all
router.get('/', async (_req: Request, res: Response) => {
    try {
        const items = await prisma.newsChannel.findMany({
            orderBy: { sortOrder: 'asc' },
            include: {
                parent: { select: { id: true, name: true } },
                _count: { select: { news: true } },
            },
        });
        res.json(items);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// GET /:id
router.get('/:id', async (req: Request, res: Response) => {
    try {
        const item = await prisma.newsChannel.findUnique({
            where: { id: parseInt(req.params.id) },
            include: {
                parent: { select: { id: true, name: true } },
                children: { orderBy: { sortOrder: 'asc' } },
            },
        });
        if (!item) { res.status(404).json({ error: 'Not found' }); return; }
        res.json(item);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// POST /
router.post('/', async (req: Request, res: Response) => {
    const { name, slug, parentId, sortOrder } = req.body;
    if (!name || !slug) { res.status(400).json({ error: 'name and slug are required' }); return; }
    try {
        const item = await prisma.newsChannel.create({
            data: {
                name, slug,
                parentId: parentId ? parseInt(parentId) : null,
                sortOrder: sortOrder ?? 0,
            },
        });
        res.status(201).json(item);
    } catch (err: unknown) {
        if ((err as { code?: string }).code === 'P2002') { res.status(409).json({ error: 'Slug already exists' }); return; }
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// PUT /:id
router.put('/:id', async (req: Request, res: Response) => {
    const { name, slug, parentId, sortOrder } = req.body;
    try {
        const item = await prisma.newsChannel.update({
            where: { id: parseInt(req.params.id) },
            data: {
                name, slug,
                parentId: parentId !== undefined ? (parentId ? parseInt(parentId) : null) : undefined,
                sortOrder: sortOrder ?? undefined,
            },
        });
        res.json(item);
    } catch (err: unknown) {
        if ((err as { code?: string }).code === 'P2025') { res.status(404).json({ error: 'Not found' }); return; }
        if ((err as { code?: string }).code === 'P2002') { res.status(409).json({ error: 'Slug already exists' }); return; }
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// DELETE /:id
router.delete('/:id', async (req: Request, res: Response) => {
    try {
        await prisma.newsChannel.delete({ where: { id: parseInt(req.params.id) } });
        res.json({ success: true });
    } catch (err: unknown) {
        if ((err as { code?: string }).code === 'P2025') { res.status(404).json({ error: 'Not found' }); return; }
        res.status(500).json({ error: 'Server error' });
    }
});

export default router;
