import { describe, it, expect } from 'vitest';
import pg from 'pg';
import { randomUUID } from 'node:crypto';
import { PostgresLearningStore } from '../src/domain/learning.js';

const connectionString=process.env.TEST_DATABASE_URL;
describe.skipIf(!connectionString)('PostgreSQL authorization and concurrency',()=>{
  it('serializes attempt limits and denies cross-user lesson completion and premature certificates',async()=>{
    const db=new pg.Pool({connectionString});
    const id=randomUUID();
    try {
      const users=await db.query(`INSERT INTO users(email,name,role,password_hash) VALUES ($1,'owner','instructor','test'),($2,'learner','learner','test'),($3,'other','learner','test') RETURNING id,role,email`,[`owner-${id}@test.invalid`,`learner-${id}@test.invalid`,`other-${id}@test.invalid`]);
      const owner=users.rows.find(x=>x.role==='instructor').id;
      const learner=users.rows.find(x=>x.email.startsWith('learner-')).id;
      const other=users.rows.find(x=>x.email.startsWith('other-')).id;
      const course=(await db.query('INSERT INTO courses(title,owner_id,published) VALUES($1,$2,true) RETURNING id',[`test-${id}`,owner])).rows[0].id;
      const topic=(await db.query("INSERT INTO topics(course_id,title,position) VALUES($1,'test',1) RETURNING id",[course])).rows[0].id;
      const lesson=(await db.query("INSERT INTO lessons(topic_id,title,position) VALUES($1,'required',1) RETURNING id",[topic])).rows[0].id;
      const enrollment=(await db.query('INSERT INTO enrollments(course_id,learner_id) VALUES($1,$2) RETURNING id',[course,learner])).rows[0].id;
      const assessment=(await db.query("INSERT INTO assessment_versions(course_id,title,passing_score,max_attempts,version) VALUES($1,'test',70,1,1) RETURNING id",[course])).rows[0].id;
      const store=new PostgresLearningStore(db);
      await expect(store.completeLesson(enrollment,lesson,other)).rejects.toThrow('LESSON_LOCKED');
      await expect(store.issueCertificate(course,learner)).rejects.toThrow('NOT_ELIGIBLE');
      const attempts=await Promise.allSettled([store.startAttempt(assessment,learner),store.startAttempt(assessment,learner)]);
      expect(attempts.filter(x=>x.status==='fulfilled')).toHaveLength(1);
      expect(attempts.filter(x=>x.status==='rejected')).toHaveLength(1);
      expect((attempts.find(x=>x.status==='rejected') as PromiseRejectedResult).reason.message).toBe('ATTEMPT_LIMIT');
      const attempt=(attempts.find(x=>x.status==='fulfilled') as PromiseFulfilledResult<{id:string}>).value;
      await store.submitAttempt(attempt.id,learner);
      await expect(store.gradeAttempt(attempt.id,other,100,'','assessor')).rejects.toThrow('INVALID_STATE');
      await store.gradeAttempt(attempt.id,owner,80,'good','assessor');
      await expect(store.issueCertificate(course,learner)).rejects.toThrow('NOT_ELIGIBLE');
      await store.completeLesson(enrollment,lesson,learner);
      expect((await store.issueCertificate(course,learner)).courseId).toBe(course);
    } finally { await db.end(); }
  });
});
