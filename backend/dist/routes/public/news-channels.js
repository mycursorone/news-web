"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const prisma_1 = require("../../utils/prisma");
const router = (0, express_1.Router)();
// GET / — 返回树状分类列表
router.get('/', async (_req, res) => {
    try {
        const channels = await prisma_1.prisma.newsChannel.findMany({
            orderBy: { sortOrder: 'asc' },
            include: {
                children: {
                    orderBy: { sortOrder: 'asc' },
                },
                _count: { select: { news: true } },
            },
        });
        // 只返回顶层（parentId == null），子级已通过 include 自动嵌套
        const tree = channels
            .filter(c => c.parentId === null)
            .map(c => ({
            id: c.id,
            name: c.name,
            slug: c.slug,
            sortOrder: c.sortOrder,
            newsCount: c._count.news,
            children: c.children.map(child => ({
                id: child.id,
                name: child.name,
                slug: child.slug,
                sortOrder: child.sortOrder,
            })),
        }));
        res.json(tree);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});
exports.default = router;
//# sourceMappingURL=news-channels.js.map