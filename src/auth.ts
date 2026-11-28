import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { config } from './config.js';
import type { Role, TokenUser } from './types.js';
export const hashPassword = (p: string) => bcrypt.hash(p, 12);
export const verifyPassword = (p: string, hash: string) => bcrypt.compare(p, hash);
export const signAccessToken = (user: TokenUser) => jwt.sign({ sub: user.id, email: user.email, name: user.name, role: user.role }, config.jwtSecret, { expiresIn: config.jwtExpiresIn as jwt.SignOptions['expiresIn'] });
export const verifyAccessToken = (token: string) => jwt.verify(token, config.jwtSecret) as { sub: string; email: string; name: string; role: Role };
