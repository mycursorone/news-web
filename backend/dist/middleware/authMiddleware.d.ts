import { Request, Response, NextFunction } from 'express';
export interface AuthRequest extends Request {
    adminId?: number;
    adminUsername?: string;
}
export declare function authMiddleware(req: AuthRequest, res: Response, next: NextFunction): void;
//# sourceMappingURL=authMiddleware.d.ts.map