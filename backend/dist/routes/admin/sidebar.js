"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const authMiddleware_1 = require("../../middleware/authMiddleware");
const prisma_1 = require("../../utils/prisma");
const router = (0, express_1.Router)();
router.use(authMiddleware_1.authMiddleware);
// ── Case Sidebar Config routes (MUST be before /:solutionId to avoid conflict) ──
// GET /api/admin/sidebar/case/:caseId
router.get('/case/:caseId', async (req, res) => {
    try {
        const caseId = parseInt(req.params.caseId);
        const config = await prisma_1.prisma.caseSidebarConfig.findUnique({ where: { caseId } });
        res.json(config || {
            caseId,
            caseSortRule: 'latest', caseManualIds: [], caseLimit: 4,
            solutionSortRule: 'latest', solutionManualIds: [], solutionLimit: 3,
            productSortRule: 'manual', productManualIds: [], productLimit: 3,
        });
    }
    catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});
// PUT /api/admin/sidebar/case/:caseId
router.put('/case/:caseId', async (req, res) => {
    const caseId = parseInt(req.params.caseId);
    const { caseSortRule, caseManualIds, caseLimit, solutionSortRule, solutionManualIds, solutionLimit, productSortRule, productManualIds, productLimit, } = req.body;
    try {
        const data = {
            caseSortRule: caseSortRule || 'latest',
            caseManualIds: caseManualIds || [],
            caseLimit: caseLimit ?? 4,
            solutionSortRule: solutionSortRule || 'latest',
            solutionManualIds: solutionManualIds || [],
            solutionLimit: solutionLimit ?? 3,
            productSortRule: productSortRule || 'manual',
            productManualIds: productManualIds || [],
            productLimit: productLimit ?? 3,
        };
        const config = await prisma_1.prisma.caseSidebarConfig.upsert({
            where: { caseId },
            update: data,
            create: { caseId, ...data },
        });
        res.json(config);
    }
    catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});
// ── Solution Sidebar Config routes ────────────────────────────────────────────
// GET /api/admin/sidebar/:solutionId
router.get('/:solutionId', async (req, res) => {
    try {
        const config = await prisma_1.prisma.sidebarConfig.findUnique({
            where: { contentId: parseInt(req.params.solutionId) },
        });
        res.json(config || {
            contentId: parseInt(req.params.solutionId),
            caseSortRule: 'latest',
            caseManualIds: [],
            caseLimit: 4,
            newsLimit: 4,
            newsSortRule: 'latest',
            // Phase 55 new fields
            productSortRule: 'manual',
            productManualIds: [],
            productLimit: 4,
            solutionManualIds: [],
            solutionLimit: 4,
        });
    }
    catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});
// PUT /api/admin/sidebar/:solutionId
router.put('/:solutionId', async (req, res) => {
    const contentId = parseInt(req.params.solutionId);
    const { caseSortRule, caseManualIds, caseLimit, newsLimit, newsSortRule, 
    // Phase 55 new fields
    productSortRule, productManualIds, productLimit, solutionManualIds, solutionLimit, } = req.body;
    try {
        const data = {
            caseSortRule: caseSortRule || 'latest',
            caseManualIds: caseManualIds || [],
            caseLimit: caseLimit ?? 4,
            newsLimit: newsLimit ?? 4,
            newsSortRule: newsSortRule || 'latest',
            productSortRule: productSortRule || 'manual',
            productManualIds: productManualIds || [],
            productLimit: productLimit ?? 4,
            solutionManualIds: solutionManualIds || [],
            solutionLimit: solutionLimit ?? 4,
        };
        const config = await prisma_1.prisma.sidebarConfig.upsert({
            where: { contentId },
            update: data,
            create: { contentId, contentType: 'solution', ...data },
        });
        res.json(config);
    }
    catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});
exports.default = router;
//# sourceMappingURL=sidebar.js.map