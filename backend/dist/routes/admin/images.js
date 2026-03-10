"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const authMiddleware_1 = require("../../middleware/authMiddleware");
const prisma_1 = require("../../utils/prisma");
const router = (0, express_1.Router)();
router.use(authMiddleware_1.authMiddleware);
// GET /api/admin/images?contentId=1&contentType=solution
router.get('/', async (req, res) => {
    const { contentId, contentType } = req.query;
    if (!contentId || !contentType) {
        res.status(400).json({ error: 'contentId and contentType are required' });
        return;
    }
    try {
        const images = await prisma_1.prisma.contentImage.findMany({
            where: { contentId: parseInt(contentId), contentType: contentType },
            orderBy: { sortOrder: 'asc' },
        });
        res.json(images);
    }
    catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});
// PUT /api/admin/images/:id — update ALT text
router.put('/:id', async (req, res) => {
    const { altText } = req.body;
    try {
        const image = await prisma_1.prisma.contentImage.update({
            where: { id: parseInt(req.params.id) },
            data: { altText: altText || '' },
        });
        res.json(image);
    }
    catch (err) {
        if (err.code === 'P2025') {
            res.status(404).json({ error: 'Not found' });
            return;
        }
        res.status(500).json({ error: 'Server error' });
    }
});
// PUT /api/admin/images/reorder — update sort order
router.put('/reorder', async (req, res) => {
    const { ids } = req.body; // [{ id: 1, sortOrder: 0 }, ...]
    if (!Array.isArray(ids)) {
        res.status(400).json({ error: 'ids array required' });
        return;
    }
    try {
        await Promise.all(ids.map(({ id, sortOrder }) => prisma_1.prisma.contentImage.update({ where: { id }, data: { sortOrder } })));
        res.json({ success: true });
    }
    catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});
// DELETE /api/admin/images/:id
router.delete('/:id', async (req, res) => {
    try {
        await prisma_1.prisma.contentImage.delete({ where: { id: parseInt(req.params.id) } });
        res.json({ success: true });
    }
    catch (err) {
        if (err.code === 'P2025') {
            res.status(404).json({ error: 'Not found' });
            return;
        }
        res.status(500).json({ error: 'Server error' });
    }
});
exports.default = router;
//# sourceMappingURL=images.js.map