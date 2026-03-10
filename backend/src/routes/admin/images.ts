import { Router, Request, Response } from 'express';
import { authMiddleware } from '../../middleware/authMiddleware';
import { prisma } from '../../utils/prisma';

const router = Router();
router.use(authMiddleware);

// GET /api/admin/images?contentId=1&contentType=solution
router.get('/', async (req: Request, res: Response) => {
    const { contentId, contentType } = req.query;
    if (!contentId || !contentType) {
        res.status(400).json({ error: 'contentId and contentType are required' });
        return;
    }
    try {
        const images = await prisma.contentImage.findMany({
            where: { contentId: parseInt(contentId as string), contentType: contentType as string },
            orderBy: { sortOrder: 'asc' },
        });
        res.json(images);
    } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

// PUT /api/admin/images/:id — update ALT text
router.put('/:id', async (req: Request, res: Response) => {
    const { altText } = req.body;
    try {
        const image = await prisma.contentImage.update({
            where: { id: parseInt(req.params.id) },
            data: { altText: altText || '' },
        });
        res.json(image);
    } catch (err: unknown) {
        if ((err as { code?: string }).code === 'P2025') { res.status(404).json({ error: 'Not found' }); return; }
        res.status(500).json({ error: 'Server error' });
    }
});

// PUT /api/admin/images/reorder — update sort order
router.put('/reorder', async (req: Request, res: Response) => {
    const { ids } = req.body; // [{ id: 1, sortOrder: 0 }, ...]
    if (!Array.isArray(ids)) { res.status(400).json({ error: 'ids array required' }); return; }
    try {
        await Promise.all(
            ids.map(({ id, sortOrder }: { id: number; sortOrder: number }) =>
                prisma.contentImage.update({ where: { id }, data: { sortOrder } })
            )
        );
        res.json({ success: true });
    } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

// DELETE /api/admin/images/:id
router.delete('/:id', async (req: Request, res: Response) => {
    try {
        await prisma.contentImage.delete({ where: { id: parseInt(req.params.id) } });
        res.json({ success: true });
    } catch (err: unknown) {
        if ((err as { code?: string }).code === 'P2025') { res.status(404).json({ error: 'Not found' }); return; }
        res.status(500).json({ error: 'Server error' });
    }
});

export default router;
