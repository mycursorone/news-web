"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const prisma_1 = require("../../utils/prisma");
const router = (0, express_1.Router)();
// GET /api/channels — all channels ordered by sortOrder
router.get('/', async (_req, res) => {
    try {
        const items = await prisma_1.prisma.channel.findMany({
            orderBy: { sortOrder: 'asc' },
            include: {
                _count: { select: { solutions: { where: { status: 'published' } } } },
            },
        });
        res.json(items);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});
// GET /api/channels/:slug
router.get('/:slug', async (req, res) => {
    try {
        const item = await prisma_1.prisma.channel.findUnique({
            where: { slug: req.params.slug },
            include: {
                solutions: {
                    where: { status: 'published' },
                    orderBy: { publishedAt: 'desc' },
                    select: { id: true, title: true, slug: true, summary: true, coverImage: true },
                },
            },
        });
        if (!item) {
            res.status(404).json({ error: 'Not found' });
            return;
        }
        res.json(item);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});
exports.default = router;
//# sourceMappingURL=channels.js.map