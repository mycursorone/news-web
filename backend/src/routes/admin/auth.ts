import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../../utils/prisma';

const router = Router();

// POST /api/admin/auth/login
router.post('/login', async (req: Request, res: Response) => {
    const { username, password } = req.body;
    if (!username || !password) {
        res.status(400).json({ error: 'Username and password are required' });
        return;
    }

    try {
        const admin = await prisma.adminUser.findUnique({ where: { username } });
        if (!admin) {
            res.status(401).json({ error: 'Invalid credentials' });
            return;
        }

        const valid = await bcrypt.compare(password, admin.passwordHash);
        if (!valid) {
            res.status(401).json({ error: 'Invalid credentials' });
            return;
        }

        const expiresIn = (process.env.JWT_EXPIRES_IN || '7d') as string;
        const token = jwt.sign(
            { id: admin.id, username: admin.username },
            process.env.JWT_SECRET || 'secret',
            { expiresIn } as jwt.SignOptions
        );

        res.json({
            token,
            user: { id: admin.id, username: admin.username },
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// GET /api/admin/auth/me - verify token & return user info
router.get('/me', async (req: Request, res: Response) => {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
    }
    try {
        const decoded = jwt.verify(
            authHeader.split(' ')[1],
            process.env.JWT_SECRET || 'secret'
        ) as { id: number; username: string };
        res.json({ id: decoded.id, username: decoded.username });
    } catch {
        res.status(401).json({ error: 'Invalid token' });
    }
});

export default router;
