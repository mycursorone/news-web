import { Router, Request, Response } from 'express';
import { authMiddleware } from '../../middleware/authMiddleware';
import { prisma } from '../../utils/prisma';

const router = Router();
router.use(authMiddleware);

router.get('/', async (_req: Request, res: Response) => {
    try {
        const items = await prisma.filterTag.findMany({ orderBy: [{ groupType: 'asc' }, { sortOrder: 'asc' }] });
        res.json(items);
    } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

router.post('/', async (req: Request, res: Response) => {
    const { groupType, label, sortOrder } = req.body;
    if (!groupType || !label) { res.status(400).json({ error: 'groupType and label required' }); return; }
    try {
        const item = await prisma.filterTag.create({ data: { groupType, label, sortOrder: sortOrder || 0 } });
        res.status(201).json(item);
    } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

router.put('/:id', async (req: Request, res: Response) => {
    const { groupType, label, sortOrder } = req.body;
    try {
        const item = await prisma.filterTag.update({
            where: { id: parseInt(req.params.id) },
            data: { groupType, label, sortOrder },
        });
        res.json(item);
    } catch (err: unknown) {
        if ((err as { code?: string }).code === 'P2025') { res.status(404).json({ error: 'Not found' }); return; }
        res.status(500).json({ error: 'Server error' });
    }
});

router.delete('/:id', async (req: Request, res: Response) => {
    try {
        await prisma.filterTag.delete({ where: { id: parseInt(req.params.id) } });
        res.json({ success: true });
    } catch (err: unknown) {
        if ((err as { code?: string }).code === 'P2025') { res.status(404).json({ error: 'Not found' }); return; }
        res.status(500).json({ error: 'Server error' });
    }
});

export default router;
