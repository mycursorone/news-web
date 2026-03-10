"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const prisma_1 = require("../../utils/prisma");
const router = (0, express_1.Router)();
// GET /api/tags?contentType=solution
router.get('/', async (req, res) => {
    const contentType = req.query.contentType;
    try {
        const tags = await prisma_1.prisma.filterTag.findMany({
            orderBy: [{ groupType: 'asc' }, { sortOrder: 'asc' }],
        });
        // Group by groupType for easier frontend rendering
        const grouped = tags.reduce((acc, tag) => {
            if (!acc[tag.groupType])
                acc[tag.groupType] = [];
            acc[tag.groupType].push(tag);
            return acc;
        }, {});
        res.json({ tags, grouped });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});
exports.default = router;
//# sourceMappingURL=tags.js.map