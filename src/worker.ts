import { Worker, Queue } from 'bullmq';
import { pool } from './db/pool.js';
const redisUrl = new URL(process.env.REDIS_URL ?? 'redis://127.0.0.1:6379');
const connection = { host: redisUrl.hostname, port: Number(redisUrl.port || 6379), username: redisUrl.username || undefined, password: redisUrl.password || undefined, ...(redisUrl.protocol === 'rediss:' ? { tls: {} } : {}) };
// Only explicitly supported, idempotent jobs are accepted. No messages are sent by this worker.
const worker = new Worker('edusphere', async job => {
  if (job.name === 'health-check') return { ok: true };
  if (job.name === 'sandbox-notification') {
    if (!pool) throw new Error('DATABASE_URL is required');
    const {userId,kind,subject,body,idempotencyKey}=job.data;
    await pool.query('INSERT INTO sandbox_notifications(user_id,kind,subject,body,idempotency_key) VALUES($1,$2,$3,$4,$5) ON CONFLICT(idempotency_key) DO NOTHING',[userId,kind,subject,body,idempotencyKey]);
    return { deliveredTo: 'local-sandbox' };
  }
  throw new Error(`Unsupported job type: ${job.name}`);
}, { connection });
worker.on('failed', (job, error) => console.error(JSON.stringify({ event: 'job_failed', jobId: job?.id, message: error.message })));
const shutdown=async()=>{await worker.close();process.exit(0)};
process.on('SIGTERM',shutdown);process.on('SIGINT',shutdown);
export const enqueueHealthCheck = async (id:string) => {
  const queue=new Queue('edusphere',{connection});
  try { return await queue.add('health-check',{}, { jobId:id, attempts:3, backoff:{type:'exponential',delay:1000} }); }
  finally { await queue.close(); }
};
