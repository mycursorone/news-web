"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const authMiddleware_1 = require("../../middleware/authMiddleware");
const prisma_1 = require("../../utils/prisma");
const router = (0, express_1.Router)();
router.use(authMiddleware_1.authMiddleware);
router.get('/', async (_req, res) => {
    try {
        const items = await prisma_1.prisma.filterTag.findMany({ orderBy: [{ groupType: 'asc' }, { sortOrder: 'asc' }] });
        res.json(items);
    }
    catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});
router.post('/', async (req, res) => {
    const { groupType, label, sortOrder } = req.body;
    if (!groupType || !label) {
        res.status(400).json({ error: 'groupType and label required' });
        return;
    }
    try {
        const item = await prisma_1.prisma.filterTag.create({ data: { groupType, label, sortOrder: sortOrder || 0 } });
        res.status(201).json(item);
    }
    catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});
router.put('/:id', async (req, res) => {
    const { groupType, label, sortOrder } = req.body;
    try {
        const item = await prisma_1.prisma.filterTag.update({
            where: { id: parseInt(req.params.id) },
            data: { groupType, label, sortOrder },
        });
        res.json(item);
    }
    catch (err) {
        if (err.code === 'P2025') {
            res.status(404).json({ error: 'Not found' });
            return;
        }
        res.status(500).json({ error: 'Server error' });
    }
});
router.delete('/:id', async (req, res) => {
    try {
        await prisma_1.prisma.filterTag.delete({ where: { id: parseInt(req.params.id) } });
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
//# sourceMappingURL=tags.js.map