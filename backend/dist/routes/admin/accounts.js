"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const prisma_1 = require("../../utils/prisma");
const authMiddleware_1 = require("../../middleware/authMiddleware");
const router = (0, express_1.Router)();
router.use(authMiddleware_1.authMiddleware);
// ─── GET /api/admin/accounts ── 列出所有管理员
router.get('/', async (_req, res) => {
    try {
        const accounts = await prisma_1.prisma.adminUser.findMany({
            select: { id: true, username: true, email: true, role: true, createdAt: true, updatedAt: true },
            orderBy: { createdAt: 'asc' },
        });
        res.json(accounts);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});
// ─── POST /api/admin/accounts ── 创建新管理员
router.post('/', async (req, res) => {
    const { username, password, email, role } = req.body;
    if (!username || !password) {
        res.status(400).json({ error: '用户名和密码为必填' });
        return;
    }
    if (password.length < 8) {
        res.status(400).json({ error: '密码至少 8 位' });
        return;
    }
    try {
        const exists = await prisma_1.prisma.adminUser.findUnique({ where: { username } });
        if (exists) {
            res.status(409).json({ error: '用户名已存在' });
            return;
        }
        const passwordHash = await bcryptjs_1.default.hash(password, 12);
        const account = await prisma_1.prisma.adminUser.create({
            data: { username, passwordHash, email: email || null, role: role || 'admin' },
            select: { id: true, username: true, email: true, role: true, createdAt: true },
        });
        res.status(201).json(account);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});
// ─── PUT /api/admin/accounts/:id ── 修改账号信息（含改密码）
router.put('/:id', async (req, res) => {
    const id = parseInt(req.params.id);
    const { username, password, email, role } = req.body;
    try {
        // 检查用户名冲突（排除自身）
        if (username) {
            const conflict = await prisma_1.prisma.adminUser.findFirst({
                where: { username, NOT: { id } },
            });
            if (conflict) {
                res.status(409).json({ error: '用户名已被使用' });
                return;
            }
        }
        const data = {};
        if (username)
            data.username = username;
        if (email !== undefined)
            data.email = email || null;
        if (role)
            data.role = role;
        if (password) {
            if (password.length < 8) {
                res.status(400).json({ error: '密码至少 8 位' });
                return;
            }
            data.passwordHash = await bcryptjs_1.default.hash(password, 12);
        }
        const account = await prisma_1.prisma.adminUser.update({
            where: { id },
            data,
            select: { id: true, username: true, email: true, role: true, updatedAt: true },
        });
        res.json(account);
    }
    catch (err) {
        if (err.code === 'P2025') {
            res.status(404).json({ error: '账号不存在' });
            return;
        }
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});
// ─── DELETE /api/admin/accounts/:id ── 删除账号（至少保留 1 个）
router.delete('/:id', async (req, res) => {
    const id = parseInt(req.params.id);
    try {
        const count = await prisma_1.prisma.adminUser.count();
        if (count <= 1) {
            res.status(400).json({ error: '至少保留一个管理员账号' });
            return;
        }
        await prisma_1.prisma.adminUser.delete({ where: { id } });
        res.json({ success: true });
    }
    catch (err) {
        if (err.code === 'P2025') {
            res.status(404).json({ error: '账号不存在' });
            return;
        }
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});
exports.default = router;
//# sourceMappingURL=accounts.js.map