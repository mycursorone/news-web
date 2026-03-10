"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const authMiddleware_1 = require("../../middleware/authMiddleware");
const prisma_1 = require("../../utils/prisma");
const router = (0, express_1.Router)();
router.use(authMiddleware_1.authMiddleware);
router.get('/', async (_req, res) => {
    try {
        const items = await prisma_1.prisma.channel.findMany({ orderBy: { sortOrder: 'asc' } });
        res.json(items);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});
router.get('/:id', async (req, res) => {
    try {
        const item = await prisma_1.prisma.channel.findUnique({ where: { id: parseInt(req.params.id) } });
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
router.post('/', async (req, res) => {
    const { name, slug, coverImage, description, sortOrder } = req.body;
    if (!name || !slug) {
        res.status(400).json({ error: 'name and slug are required' });
        return;
    }
    try {
        const item = await prisma_1.prisma.channel.create({
            data: { name, slug, coverImage, description, sortOrder: sortOrder || 0 },
        });
        res.status(201).json(item);
    }
    catch (err) {
        if (err.code === 'P2002') {
            res.status(409).json({ error: 'Slug exists' });
            return;
        }
        res.status(500).json({ error: 'Server error' });
    }
});
router.put('/:id', async (req, res) => {
    const { name, slug, coverImage, description, sortOrder } = req.body;
    try {
        const item = await prisma_1.prisma.channel.update({
            where: { id: parseInt(req.params.id) },
            data: { name, slug, coverImage, description, sortOrder },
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
        await prisma_1.prisma.channel.delete({ where: { id: parseInt(req.params.id) } });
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
//# sourceMappingURL=channels.js.map