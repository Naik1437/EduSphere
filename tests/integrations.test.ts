import { describe,it,expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';

describe('integration API boundaries',()=>{
  it('serves Swagger and an OpenAPI document',async()=>{
    const app=createApp();
    expect((await request(app).get('/docs/')).status).toBe(200);
    const spec=await request(app).get('/openapi.json');
    expect(spec.status).toBe(200);
    expect(spec.body.openapi).toBe('3.0.3');
  });
  it('requires authentication before accepting object or sandbox operations',async()=>{
    const app=createApp();
    expect((await request(app).post('/api/v1/objects').send({contentType:'text/plain',contentBase64:'QQ=='})).status).toBe(401);
    expect((await request(app).post('/api/v1/sandbox/payments').send({})).status).toBe(401);
  });
});
