import { describe,it,expect } from 'vitest';
import request from 'supertest';
import pg from 'pg';
import { randomUUID } from 'node:crypto';
import { createApp } from '../src/app.js';
import { PostgresLearningStore } from '../src/domain/learning.js';
import { signAccessToken } from '../src/auth.js';
import S3rver from 's3rver';
import { mkdtempSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

describe.skipIf(!process.env.DATABASE_URL)('video and local payment workflows',()=>{
 it('stores and retrieves a private object using a local S3-compatible service',async()=>{
  const service=new S3rver({port:4569,address:'127.0.0.1',silent:true,directory:mkdtempSync(path.join(os.tmpdir(),'edusphere-s3-')),configureBuckets:[{name:'edusphere-test'}]});
  await service.run();const db=new pg.Pool({connectionString:process.env.DATABASE_URL});
  try{process.env.S3_ENDPOINT='http://127.0.0.1:4569';process.env.S3_BUCKET='edusphere-test';process.env.S3_ACCESS_KEY='S3RVER';process.env.S3_SECRET_KEY='S3RVER';const id=randomUUID();const users=await db.query(`INSERT INTO users(email,name,role,password_hash) VALUES($1,'A','learner','x'),($2,'B','learner','x') RETURNING id,email,name,role`,[`a-${id}@test.invalid`,`b-${id}@test.invalid`]);const app=createApp(new PostgresLearningStore(db));const auth=(u:any)=>`Bearer ${signAccessToken(u)}`;const uploaded=await request(app).post('/api/v1/objects').set('Authorization',auth(users.rows[0])).send({contentType:'text/plain',contentBase64:Buffer.from('synthetic document').toString('base64')});expect(uploaded.status).toBe(201);expect((await request(app).get(`/api/v1/objects/${uploaded.body.id}`).set('Authorization',auth(users.rows[1]))).status).toBe(404);const downloaded=await request(app).get(`/api/v1/objects/${uploaded.body.id}`).set('Authorization',auth(users.rows[0]));expect(downloaded.status).toBe(200);expect(downloaded.text).toBe('synthetic document');}finally{await db.end();await service.close()}
 });
 it('authenticates each of the five seeded roles',async()=>{
  const db=new pg.Pool({connectionString:process.env.DATABASE_URL});try{const app=createApp(new PostgresLearningStore(db));for(const [name,role] of [['learner','learner'],['instructor','instructor'],['author','course_author'],['assessor','assessor'],['admin','administrator']]){const result=await request(app).post('/api/v1/auth/login').send({email:`${name}@edusphere.test`,password:'EduSphere123!'});expect(result.status).toBe(200);expect(result.body.user.role).toBe(role)}}finally{await db.end()}
 });
 it('persists assignment, rubric grade, feedback and reassessment through Python',async()=>{
  const db=new pg.Pool({connectionString:process.env.DATABASE_URL});const marker=randomUUID();
  try{
   const users=await db.query(`INSERT INTO users(email,name,role,password_hash) VALUES($1,'Admin','administrator','x'),($2,'Learner','learner','x') RETURNING id,email,name,role`,[`admin-${marker}@test.invalid`,`learner-${marker}@test.invalid`]);const admin=users.rows[0],learner=users.rows[1];
   const course=(await db.query(`INSERT INTO courses(title,owner_id,published) VALUES('Rubric test',$1,true) RETURNING id`,[admin.id])).rows[0].id;
   await db.query(`INSERT INTO enrollments(course_id,learner_id) VALUES($1,$2)`,[course,learner.id]);
   const assessment=(await db.query(`INSERT INTO assessment_versions(course_id,title,passing_score,max_attempts,version) VALUES($1,'Assignment',70,1,1) RETURNING id`,[course])).rows[0].id;
   const app=createApp(new PostgresLearningStore(db));const auth=(u:any)=>`Bearer ${signAccessToken(u)}`;
   const attempt=await request(app).post('/api/v1/attempts').set('Authorization',auth(learner)).send({assessmentId:assessment});expect(attempt.status).toBe(201);
   expect((await request(app).post(`/api/v1/attempts/${attempt.body.id}/assignment`).set('Authorization',auth(learner)).send({content:'Synthetic work'})).status).toBe(201);
   expect((await request(app).post(`/api/v1/attempts/${attempt.body.id}/assignment`).set('Authorization',auth(learner)).send({content:'duplicate'})).status).toBe(409);
   const grade=await request(app).post(`/api/v1/attempts/${attempt.body.id}/rubric-grade`).set('Authorization',auth(admin)).send({scores:{quality:80,evidence:90},weights:{quality:0.5,evidence:0.5},feedback:'Good work'});expect(grade.status).toBe(200);expect(Number(grade.body.score)).toBe(85);
   const persisted=await db.query('SELECT score,feedback FROM grades WHERE attempt_id=$1',[attempt.body.id]);expect(persisted.rows[0].feedback).toBe('Good work');
   expect((await request(app).post(`/api/v1/attempts/${attempt.body.id}/reevaluate`).set('Authorization',auth(learner))).status).toBe(200);
   const revised=await request(app).post(`/api/v1/attempts/${attempt.body.id}/rubric-grade`).set('Authorization',auth(admin)).send({scores:{quality:100,evidence:80},weights:{quality:0.5,evidence:0.5},feedback:'Revised'});expect(revised.status).toBe(200);expect(Number(revised.body.score)).toBe(90);
  }finally{await db.end()}
 });
 it('restricts mock video until prerequisite completion and confirms a sandbox payment idempotently',async()=>{
  const db=new pg.Pool({connectionString:process.env.DATABASE_URL});const marker=randomUUID();
  try{
   const users=await db.query(`INSERT INTO users(email,name,role,password_hash) VALUES($1,'Owner','instructor','x'),($2,'Learner','learner','x'),($3,'Other','learner','x') RETURNING id,email,name,role`,[`owner-${marker}@test.invalid`,`learner-${marker}@test.invalid`,`other-${marker}@test.invalid`]);
   const owner=users.rows[0],learner=users.rows[1],other=users.rows[2];const course=(await db.query(`INSERT INTO courses(title,owner_id,published,price_cents) VALUES('Video test',$1,true,100) RETURNING id`,[owner.id])).rows[0].id;
   const topic=(await db.query(`INSERT INTO topics(course_id,title,position) VALUES($1,'Topic',1) RETURNING id`,[course])).rows[0].id;
   const first=(await db.query(`INSERT INTO lessons(topic_id,title,position) VALUES($1,'First',1) RETURNING id`,[topic])).rows[0].id;
   const second=(await db.query(`INSERT INTO lessons(topic_id,title,position) VALUES($1,'Second',2) RETURNING id`,[topic])).rows[0].id;
   const app=createApp(new PostgresLearningStore(db));const auth=(u:any)=>`Bearer ${signAccessToken(u)}`;process.env.ENABLE_PAYMENT_SIMULATOR='true';
   expect((await request(app).post('/api/v1/enrollments').set('Authorization',auth(learner)).send({courseId:course})).status).toBe(404);
   const payment=await request(app).post('/api/v1/sandbox/payments').set('Authorization',auth(learner)).send({courseId:course,idempotencyKey:randomUUID()});expect(payment.status).toBe(201);
   const confirmation=await request(app).post(`/api/v1/sandbox/payments/${payment.body.id}/confirm`).set('Authorization',auth(learner));expect(confirmation.status).toBe(200);
   const duplicate=await request(app).post(`/api/v1/sandbox/payments/${payment.body.id}/confirm`).set('Authorization',auth(learner));expect(duplicate.body.enrollment.id).toBe(confirmation.body.enrollment.id);
   expect((await request(app).get(`/api/v1/lessons/${second}/video`).set('Authorization',auth(other))).status).toBe(404);
   expect((await request(app).get(`/api/v1/lessons/${second}/video`).set('Authorization',auth(learner))).status).toBe(404);
   expect((await request(app).post(`/api/v1/lessons/${first}/complete`).set('Authorization',auth(learner)).send({enrollmentId:confirmation.body.enrollment.id})).status).toBe(200);
   const video=await request(app).get(`/api/v1/lessons/${second}/video`).set('Authorization',auth(learner)).set('Range','bytes=0-15');expect(video.status).toBe(206);expect(video.headers['content-type']).toContain('video/mp4');
  }finally{await db.end()}
 });
});
