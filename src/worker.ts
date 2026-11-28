import { Worker, Queue } from 'bullmq';
const redisUrl = new URL(process.env.REDIS_URL ?? 'redis://127.0.0.1:6379');
const connection = { host: redisUrl.hostname, port: Number(redisUrl.port || 6379), username: redisUrl.username || undefined, password: redisUrl.password || undefined, ...(redisUrl.protocol === 'rediss:' ? { tls: {} } : {}) };
// Only explicitly supported, idempotent jobs are accepted. No messages are sent by this worker.
const worker = new Worker('edusphere', async job => {
  if (job.name !== 'health-check') throw new Error(`Unsupported job type: ${job.name}`);
  return { ok: true };
}, { connection });
worker.on('failed', (job, error) => console.error(JSON.stringify({ event: 'job_failed', jobId: job?.id, message: error.message })));
const shutdown=async()=>{await worker.close();process.exit(0)};
process.on('SIGTERM',shutdown);process.on('SIGINT',shutdown);
export const enqueueHealthCheck = async (id:string) => {
  const queue=new Queue('edusphere',{connection});
  try { return await queue.add('health-check',{}, { jobId:id, attempts:3, backoff:{type:'exponential',delay:1000} }); }
  finally { await queue.close(); }
};
