"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const authMiddleware_1 = require("../../middleware/authMiddleware");
const prisma_1 = require("../../utils/prisma");
const router = (0, express_1.Router)();
router.use(authMiddleware_1.authMiddleware);
router.get('/', async (_req, res) => {
    try {
        const items = await prisma_1.prisma.redirectMap.findMany({ orderBy: { createdAt: 'desc' } });
        res.json(items);
    }
    catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});
router.post('/', async (req, res) => {
    const { oldPath, newPath, statusCode } = req.body;
    if (!oldPath || !newPath) {
        res.status(400).json({ error: 'oldPath and newPath required' });
        return;
    }
    try {
        const item = await prisma_1.prisma.redirectMap.create({ data: { oldPath, newPath, statusCode: statusCode || 301 } });
        res.status(201).json(item);
    }
    catch (err) {
        if (err.code === 'P2002') {
            res.status(409).json({ error: 'oldPath already exists' });
            return;
        }
        res.status(500).json({ error: 'Server error' });
    }
});
router.delete('/:oldPath', async (req, res) => {
    try {
        await prisma_1.prisma.redirectMap.delete({ where: { oldPath: decodeURIComponent(req.params.oldPath) } });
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
//# sourceMappingURL=redirects.js.map