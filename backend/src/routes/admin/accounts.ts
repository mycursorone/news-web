import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../../utils/prisma';
import { authMiddleware } from '../../middleware/authMiddleware';

const router = Router();
router.use(authMiddleware);

// ─── GET /api/admin/accounts ── 列出所有管理员
router.get('/', async (_req: Request, res: Response) => {
    try {
        const accounts = await prisma.adminUser.findMany({
            select: { id: true, username: true, email: true, role: true, createdAt: true, updatedAt: true },
            orderBy: { createdAt: 'asc' },
        });
        res.json(accounts);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// ─── POST /api/admin/accounts ── 创建新管理员
router.post('/', async (req: Request, res: Response) => {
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
        const exists = await prisma.adminUser.findUnique({ where: { username } });
        if (exists) {
            res.status(409).json({ error: '用户名已存在' });
            return;
        }
        const passwordHash = await bcrypt.hash(password, 12);
        const account = await prisma.adminUser.create({
            data: { username, passwordHash, email: email || null, role: role || 'admin' },
            select: { id: true, username: true, email: true, role: true, createdAt: true },
        });
        res.status(201).json(account);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// ─── PUT /api/admin/accounts/:id ── 修改账号信息（含改密码）
router.put('/:id', async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    const { username, password, email, role } = req.body;

    try {
        // 检查用户名冲突（排除自身）
        if (username) {
            const conflict = await prisma.adminUser.findFirst({
                where: { username, NOT: { id } },
            });
            if (conflict) {
                res.status(409).json({ error: '用户名已被使用' });
                return;
            }
        }

        const data: Record<string, unknown> = {};
        if (username) data.username = username;
        if (email !== undefined) data.email = email || null;
        if (role) data.role = role;
        if (password) {
            if (password.length < 8) {
                res.status(400).json({ error: '密码至少 8 位' });
                return;
            }
            data.passwordHash = await bcrypt.hash(password, 12);
        }

        const account = await prisma.adminUser.update({
            where: { id },
            data,
            select: { id: true, username: true, email: true, role: true, updatedAt: true },
        });
        res.json(account);
    } catch (err: any) {
        if (err.code === 'P2025') {
            res.status(404).json({ error: '账号不存在' });
            return;
        }
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// ─── DELETE /api/admin/accounts/:id ── 删除账号（至少保留 1 个）
router.delete('/:id', async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    try {
        const count = await prisma.adminUser.count();
        if (count <= 1) {
            res.status(400).json({ error: '至少保留一个管理员账号' });
            return;
        }
        await prisma.adminUser.delete({ where: { id } });
        res.json({ success: true });
    } catch (err: any) {
        if (err.code === 'P2025') {
            res.status(404).json({ error: '账号不存在' });
            return;
        }
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

export default router;
