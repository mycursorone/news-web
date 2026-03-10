import { Request, Response, NextFunction } from 'express';
/**
 * 末尾斜杠 301 重定向中间件
 * 将 /solutions/ 重定向到 /solutions（仅对 API 路径之外的请求生效）
 * 注意：此中间件处理 API 层面的规范化，前端 Next.js 也有对应处理
 */
export declare function trailingSlashMiddleware(req: Request, res: Response, next: NextFunction): void;
//# sourceMappingURL=trailingSlash.d.ts.map