import { describe, it, expect, afterAll } from 'vitest';
import request from 'supertest';
import pg from 'pg';
import { randomUUID } from 'node:crypto';
import { createApp } from '../src/app.js';
import { PostgresLearningStore } from '../src/domain/learning.js';
import { hashPassword } from '../src/auth.js';

const connectionString = process.env.TEST_DATABASE_URL ?? process.env.DATABASE_URL;
describe.skipIf(!connectionString)('history, refresh-token and webhook controls', () => {
  const db = new pg.Pool({ connectionString });
  const app = createApp(new PostgresLearningStore(db));
  afterAll(async () => { await db.end(); });

  it('records course history and rejects assessment-version mutation', async () => {
    const marker = randomUUID();
    const user = (await db.query("INSERT INTO users(email,name,role,password_hash) VALUES($1,'History owner','course_author','x') RETURNING id", [`history-${marker}@test.invalid`])).rows[0];
    const course = (await db.query("INSERT INTO courses(title,owner_id,description) VALUES('History course',$1,'v1') RETURNING id", [user.id])).rows[0].id;
    const history = await db.query('SELECT title,description,version FROM course_versions WHERE course_id=$1', [course]);
    expect(history.rows).toHaveLength(1);
    expect(history.rows[0]).toMatchObject({ title: 'History course', description: 'v1', version: 1 });
    const assessment = (await db.query("INSERT INTO assessment_versions(course_id,title,passing_score,max_attempts,version) VALUES($1,'Immutable',70,1,1) RETURNING id", [course])).rows[0].id;
    await expect(db.query("UPDATE assessment_versions SET title='mutated' WHERE id=$1", [assessment])).rejects.toThrow('ASSESSMENT_VERSION_IMMUTABLE');
  });

  it('issues, refreshes and revokes a durable refresh token', async () => {
    const marker = randomUUID();
    const passwordHash = await hashPassword('EduSphere123!');
    await db.query("INSERT INTO users(email,name,role,password_hash) VALUES($1,'Refresh learner','learner',$2)", [`refresh-${marker}@test.invalid`, passwordHash]);
    const login = await request(app).post('/api/v1/auth/login').send({ email: `refresh-${marker}@test.invalid`, password: 'EduSphere123!' });
    expect(login.status).toBe(200);
    expect(typeof login.body.refreshToken).toBe('string');
    expect((await request(app).post('/api/v1/auth/refresh').send({ refreshToken: login.body.refreshToken })).status).toBe(200);
    expect((await request(app).post('/api/v1/auth/revoke').send({ refreshToken: login.body.refreshToken })).status).toBe(204);
    expect((await request(app).post('/api/v1/auth/refresh').send({ refreshToken: login.body.refreshToken })).status).toBe(401);
  });

  it('accepts a webhook once and replays duplicate idempotency keys', async () => {
    process.env.WEBHOOK_SECRET = 'test-webhook-secret';
    process.env.REDIS_URL = process.env.REDIS_URL ?? 'redis://redis:6379';
    const key = randomUUID();
    const first = await request(app).post('/api/v1/webhooks/local').set('x-webhook-secret', 'test-webhook-secret').set('x-idempotency-key', key).send({ type: 'synthetic.test' });
    expect(first.status).toBe(202);
    const second = await request(app).post('/api/v1/webhooks/local').set('x-webhook-secret', 'test-webhook-secret').set('x-idempotency-key', key).send({ type: 'synthetic.test' });
    expect(second.status).toBe(202);
    expect(second.body.replayed).toBe(true);
    expect((await db.query('SELECT count(*)::int AS count FROM webhook_events WHERE provider=$1 AND event_key=$2', ['local', key])).rows[0].count).toBe(1);
  });
});
