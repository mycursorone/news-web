import { Router, Request, Response } from 'express';
import { authMiddleware } from '../../middleware/authMiddleware';
import { prisma } from '../../utils/prisma';

const router = Router();
router.use(authMiddleware);

router.get('/', async (_req: Request, res: Response) => {
    try {
        const items = await prisma.channel.findMany({ orderBy: { sortOrder: 'asc' } });
        res.json(items);
    } catch (err) { console.error(err); res.status(500).json({ error: 'Server error' }); }
});

router.get('/:id', async (req: Request, res: Response) => {
    try {
        const item = await prisma.channel.findUnique({ where: { id: parseInt(req.params.id) } });
        if (!item) { res.status(404).json({ error: 'Not found' }); return; }
        res.json(item);
    } catch (err) { console.error(err); res.status(500).json({ error: 'Server error' }); }
});

router.post('/', async (req: Request, res: Response) => {
    const { name, slug, coverImage, description, sortOrder } = req.body;
    if (!name || !slug) { res.status(400).json({ error: 'name and slug are required' }); return; }
    try {
        const item = await prisma.channel.create({
            data: { name, slug, coverImage, description, sortOrder: sortOrder || 0 },
        });
        res.status(201).json(item);
    } catch (err: unknown) {
        if ((err as { code?: string }).code === 'P2002') { res.status(409).json({ error: 'Slug exists' }); return; }
        res.status(500).json({ error: 'Server error' });
    }
});

router.put('/:id', async (req: Request, res: Response) => {
    const { name, slug, coverImage, description, sortOrder } = req.body;
    try {
        const item = await prisma.channel.update({
            where: { id: parseInt(req.params.id) },
            data: { name, slug, coverImage, description, sortOrder },
        });
        res.json(item);
    } catch (err: unknown) {
        if ((err as { code?: string }).code === 'P2025') { res.status(404).json({ error: 'Not found' }); return; }
        res.status(500).json({ error: 'Server error' });
    }
});

router.delete('/:id', async (req: Request, res: Response) => {
    try {
        await prisma.channel.delete({ where: { id: parseInt(req.params.id) } });
        res.json({ success: true });
    } catch (err: unknown) {
        if ((err as { code?: string }).code === 'P2025') { res.status(404).json({ error: 'Not found' }); return; }
        res.status(500).json({ error: 'Server error' });
    }
});

export default router;
