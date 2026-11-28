import type { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../auth.js';
import type { Role, TokenUser } from '../types.js';
declare global { namespace Express { interface Request { user?: TokenUser } } }
export function requireAuth(req: Request, res: Response, next: NextFunction) { const header = req.header('authorization'); if (!header?.startsWith('Bearer ')) return res.status(401).json({ error: 'AUTH_REQUIRED' }); try { const p = verifyAccessToken(header.slice(7)); req.user = { id: p.sub, email: p.email, name: p.name, role: p.role }; next(); } catch { return res.status(401).json({ error: 'INVALID_TOKEN' }); } }
export const requireRoles = (...allowed: Role[]) => (req: Request, res: Response, next: NextFunction) => req.user && allowed.includes(req.user.role) ? next() : res.status(403).json({ error: 'FORBIDDEN' });
