"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const authMiddleware_1 = require("../../middleware/authMiddleware");
const prisma_1 = require("../../utils/prisma");
const router = (0, express_1.Router)();
router.use(authMiddleware_1.authMiddleware);
// GET /api/admin/products  — list with pagination
router.get('/', async (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const q = req.query.q;
    const where = {};
    if (q)
        where.OR = [
            { name: { contains: q, mode: 'insensitive' } },
            { model: { contains: q, mode: 'insensitive' } },
        ];
    try {
        const [items, total] = await Promise.all([
            prisma_1.prisma.product.findMany({
                where,
                skip: (page - 1) * limit,
                take: limit,
                orderBy: { createdAt: 'desc' },
                select: {
                    id: true, name: true, model: true, slug: true,
                    summary: true, coverImage: true, status: true,
                    publishedAt: true, createdAt: true,
                },
            }),
            prisma_1.prisma.product.count({ where }),
        ]);
        res.json({ items, total, page, limit, totalPages: Math.ceil(total / limit) });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});
// GET /api/admin/products/:id
router.get('/:id', async (req, res) => {
    try {
        const product = await prisma_1.prisma.product.findUnique({
            where: { id: parseInt(req.params.id) },
        });
        if (!product) {
            res.status(404).json({ error: 'Not found' });
            return;
        }
        res.json(product);
    }
    catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});
// POST /api/admin/products
router.post('/', async (req, res) => {
    const { name, model, slug, summary, description, coverImage, status, publishedAt } = req.body;
    if (!name || !model || !slug) {
        res.status(400).json({ error: 'name, model, slug are required' });
        return;
    }
    try {
        const product = await prisma_1.prisma.product.create({
            data: {
                name, model, slug,
                summary: summary || null,
                description: description || null,
                coverImage: coverImage || null,
                status: status || 'draft',
                publishedAt: publishedAt ? new Date(publishedAt) : null,
            },
        });
        res.status(201).json(product);
    }
    catch (err) {
        if (err?.code === 'P2002') {
            res.status(400).json({ error: 'Slug already exists' });
        }
        else {
            console.error(err);
            res.status(500).json({ error: 'Server error' });
        }
    }
});
// PUT /api/admin/products/:id
router.put('/:id', async (req, res) => {
    const id = parseInt(req.params.id);
    const { name, model, slug, summary, description, coverImage, status, publishedAt } = req.body;
    try {
        const product = await prisma_1.prisma.product.update({
            where: { id },
            data: {
                ...(name !== undefined && { name }),
                ...(model !== undefined && { model }),
                ...(slug !== undefined && { slug }),
                summary: summary ?? null,
                description: description ?? null,
                coverImage: coverImage ?? null,
                ...(status !== undefined && { status }),
                publishedAt: publishedAt ? new Date(publishedAt) : null,
            },
        });
        res.json(product);
    }
    catch (err) {
        if (err?.code === 'P2025') {
            res.status(404).json({ error: 'Not found' });
        }
        else {
            console.error(err);
            res.status(500).json({ error: 'Server error' });
        }
    }
});
// DELETE /api/admin/products/:id
router.delete('/:id', async (req, res) => {
    try {
        await prisma_1.prisma.product.delete({ where: { id: parseInt(req.params.id) } });
        res.json({ success: true });
    }
    catch (err) {
        if (err?.code === 'P2025') {
            res.status(404).json({ error: 'Not found' });
        }
        else {
            res.status(500).json({ error: 'Server error' });
        }
    }
});
exports.default = router;
//# sourceMappingURL=products.js.map