import { Router } from 'express';
import { createHash, randomBytes } from 'node:crypto';
import { z } from 'zod';
import { hashPassword, signAccessToken, verifyPassword } from './auth.js';
import { requireAuth } from './middleware/auth.js';

const digest = (value: string) => createHash('sha256').update(value).digest('hex');

export function createAuthRouter(store: any) {
  const router = Router();
  const issue = async (user: any) => {
    const refreshToken = randomBytes(32).toString('hex');
    if (store.db) await store.db.query("INSERT INTO refresh_tokens(user_id,token_hash,expires_at) VALUES($1,$2,now()+interval '30 days')", [user.id, digest(refreshToken)]);
    return { accessToken: signAccessToken(user), ...(store.db ? { refreshToken } : {}) };
  };
  router.post('/login', async (req, res) => {
    try {
      const parsed = z.object({ email: z.string().email(), password: z.string() }).strict().safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: 'INVALID_INPUT' });
      const user = await store.getUser(parsed.data.email);
      if (!user || !(await verifyPassword(parsed.data.password, user.passwordHash))) return res.status(401).json({ error: 'INVALID_CREDENTIALS' });
      const { passwordHash, ...safe } = user;
      res.json({ user: safe, ...(await issue(safe)) });
    } catch { res.status(503).json({ error: 'AUTH_UNAVAILABLE' }); }
  });
  router.post('/refresh', async (req, res) => {
    const parsed = z.object({ refreshToken: z.string().min(32) }).strict().safeParse(req.body);
    if (!parsed.success || !store.db) return res.status(400).json({ error: 'INVALID_INPUT' });
    try {
      const r = await store.db.query("SELECT u.id,u.email,u.name,u.role FROM refresh_tokens t JOIN users u ON u.id=t.user_id WHERE t.token_hash=$1 AND t.revoked_at IS NULL AND t.expires_at>now()", [digest(parsed.data.refreshToken)]);
      if (!r.rowCount) return res.status(401).json({ error: 'INVALID_REFRESH_TOKEN' });
      res.json({ accessToken: signAccessToken(r.rows[0]) });
    } catch { res.status(503).json({ error: 'AUTH_UNAVAILABLE' }); }
  });
  router.post('/revoke', async (req, res) => {
    const parsed = z.object({ refreshToken: z.string().min(32) }).strict().safeParse(req.body);
    if (!parsed.success || !store.db) return res.status(400).json({ error: 'INVALID_INPUT' });
    try {
      await store.db.query('UPDATE refresh_tokens SET revoked_at=now() WHERE token_hash=$1 AND revoked_at IS NULL', [digest(parsed.data.refreshToken)]);
      res.status(204).end();
    } catch { res.status(503).json({ error: 'AUTH_UNAVAILABLE' }); }
  });
  router.post('/issue-refresh', requireAuth, async (req, res) => {
    if (!store.db) return res.status(503).json({ error: 'AUTH_UNAVAILABLE' });
    try { const refreshToken = randomBytes(32).toString('hex'); await store.db.query("INSERT INTO refresh_tokens(user_id,token_hash,expires_at) VALUES($1,$2,now()+interval '30 days')", [req.user!.id, digest(refreshToken)]); res.status(201).json({ refreshToken }); }
    catch { res.status(503).json({ error: 'AUTH_UNAVAILABLE' }); }
  });
  return router;
}
