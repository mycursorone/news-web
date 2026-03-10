import { Request, Response, NextFunction } from 'express';
import { prisma } from '../utils/prisma';

/**
 * 内容迁移 301 重定向中间件
 * 查询 redirect_map 表，处理 slug 改名等内容迁移场景
 * 末尾斜杠由 trailingSlash.ts 处理，此处不重复处理
 */
export async function seoRedirectMiddleware(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const redirect = await prisma.redirectMap.findUnique({
            where: { oldPath: req.path },
        });
        if (redirect) {
            res.redirect(redirect.statusCode, redirect.newPath);
            return;
        }
    } catch {
        // 数据库查询失败时不阻断请求
    }
    next();
}
