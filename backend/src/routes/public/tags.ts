import { Router, Request, Response } from 'express';
import { prisma } from '../../utils/prisma';

const router = Router();

// GET /api/tags?contentType=solution
router.get('/', async (req: Request, res: Response) => {
    const contentType = req.query.contentType as string;
    try {
        const tags = await prisma.filterTag.findMany({
            orderBy: [{ groupType: 'asc' }, { sortOrder: 'asc' }],
        });

        // Group by groupType for easier frontend rendering
        const grouped = tags.reduce((acc: Record<string, typeof tags>, tag) => {
            if (!acc[tag.groupType]) acc[tag.groupType] = [];
            acc[tag.groupType].push(tag);
            return acc;
        }, {});

        res.json({ tags, grouped });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

export default router;
