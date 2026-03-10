import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware, AuthRequest } from '../../middleware/authMiddleware';

const prisma = new PrismaClient();
const router = Router();

router.use(authMiddleware);

// GET /api/admin/seo-assets
router.get('/', async (req: AuthRequest, res: Response) => {
    try {
        const type = req.query.type as string;
        const where = type ? { type } : {};
        const assets = await prisma.systemSeoAsset.findMany({
            where,
            orderBy: { updatedAt: 'desc' }
        });
        res.json(assets);
    } catch (err) {
        console.error('[SEO Assets] GET error:', err);
        res.status(500).json({ error: 'Failed to fetch assets' });
    }
});

// GET /api/admin/seo-assets/:id
router.get('/:id', async (req: AuthRequest, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        const asset = await prisma.systemSeoAsset.findUnique({ where: { id } });
        if (!asset) return res.status(404).json({ error: 'Asset not found' });
        res.json(asset);
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});

// POST /api/admin/seo-assets
router.post('/', async (req: AuthRequest, res: Response) => {
    try {
        const { name, type, content, isActive } = req.body;
        if (!name || !type || !content) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        const asset = await prisma.systemSeoAsset.create({
            data: {
                name,
                type,
                content,
                isActive: isActive ?? true
            }
        });
        res.status(201).json(asset);
    } catch (err) {
        console.error('[SEO Assets] Create error:', err);
        res.status(500).json({ error: 'Failed to create asset' });
    }
});

// PUT /api/admin/seo-assets/:id
router.put('/:id', async (req: AuthRequest, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        const { name, type, content, isActive } = req.body;

        const asset = await prisma.systemSeoAsset.update({
            where: { id },
            data: {
                name, type, content,
                isActive: isActive ?? true
            }
        });
        res.json(asset);
    } catch (err) {
        console.error('[SEO Assets] Update error:', err);
        res.status(500).json({ error: 'Failed to update asset' });
    }
});

// DELETE /api/admin/seo-assets/:id
router.delete('/:id', async (req: AuthRequest, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        await prisma.systemSeoAsset.delete({ where: { id } });
        res.json({ success: true });
    } catch (err) {
        console.error('[SEO Assets] Delete error:', err);
        res.status(500).json({ error: 'Failed to delete asset' });
    }
});

export default router;
