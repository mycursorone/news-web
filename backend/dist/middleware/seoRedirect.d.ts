import { Request, Response, NextFunction } from 'express';
/**
 * 内容迁移 301 重定向中间件
 * 查询 redirect_map 表，处理 slug 改名等内容迁移场景
 * 末尾斜杠由 trailingSlash.ts 处理，此处不重复处理
 */
export declare function seoRedirectMiddleware(req: Request, res: Response, next: NextFunction): Promise<void>;
//# sourceMappingURL=seoRedirect.d.ts.map