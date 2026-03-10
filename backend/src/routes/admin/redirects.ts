import { Router, Request, Response } from 'express';
import { authMiddleware } from '../../middleware/authMiddleware';
import { prisma } from '../../utils/prisma';

const router = Router();
router.use(authMiddleware);

router.get('/', async (_req: Request, res: Response) => {
    try {
        const items = await prisma.redirectMap.findMany({ orderBy: { createdAt: 'desc' } });
        res.json(items);
    } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

router.post('/', async (req: Request, res: Response) => {
    const { oldPath, newPath, statusCode } = req.body;
    if (!oldPath || !newPath) { res.status(400).json({ error: 'oldPath and newPath required' }); return; }
    try {
        const item = await prisma.redirectMap.create({ data: { oldPath, newPath, statusCode: statusCode || 301 } });
        res.status(201).json(item);
    } catch (err: unknown) {
        if ((err as { code?: string }).code === 'P2002') { res.status(409).json({ error: 'oldPath already exists' }); return; }
        res.status(500).json({ error: 'Server error' });
    }
});

router.delete('/:oldPath', async (req: Request, res: Response) => {
    try {
        await prisma.redirectMap.delete({ where: { oldPath: decodeURIComponent(req.params.oldPath) } });
        res.json({ success: true });
    } catch (err: unknown) {
        if ((err as { code?: string }).code === 'P2025') { res.status(404).json({ error: 'Not found' }); return; }
        res.status(500).json({ error: 'Server error' });
    }
});

export default router;
