import { createApp } from './app.js'; import { config } from './config.js'; import { PostgresLearningStore } from './domain/learning.js';
if (!config.databaseUrl) throw new Error('DATABASE_URL is required; in-memory storage is reserved for tests');
if (process.env.NODE_ENV === 'production' && (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32)) throw new Error('A strong JWT_SECRET is required in production');
const store = new PostgresLearningStore();
createApp(store).listen(config.port,()=>console.log(`EduSphere API listening on http://localhost:${config.port} (${store?'postgres':'memory'})`));
