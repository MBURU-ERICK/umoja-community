import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getConnectionToken } from '@nestjs/mongoose';
import { Connection } from 'mongoose';
import request from 'supertest';
import { configureApp } from '../src/configure-app';

describe('MongoDB API', () => {
  let app: INestApplication;
  let db: Connection;
  let userId: string;
  const sample = {name:'Umoja Developers', description:'Learn together', type:'estate'};
  beforeAll(async () => {
    const uri = process.env.MONGODB_TEST_URI;
    if (!uri || !/\/umoja_test(?:\?|$)/.test(uri)) throw new Error('Set MONGODB_TEST_URI to a dedicated umoja_test database');
    process.env.MONGODB_URI = uri;
    const {AppModule} = await import('../src/app.module');
    const module = await Test.createTestingModule({imports:[AppModule]}).compile();
    app = module.createNestApplication(); configureApp(app); await app.init();
    db = app.get(getConnectionToken());
    for (const model of Object.values(db.models)) await model.init();
  });
  beforeEach(async () => {
    for (const model of Object.values(db.models)) await model.deleteMany({});
    const res = await request(app.getHttpServer()).post('/api/users').send({name:'Alice',email:'alice@example.com',profile:{skills:['NestJS']}}).expect(201);
    userId = res.body._id;
  });
  afterAll(async () => { if (app) await app.close(); });
  const create = () => request(app.getHttpServer()).post('/api/communities').send({...sample,userId});
  it('retrieves users and rejects duplicate email', async () => {
    await request(app.getHttpServer()).get(`/api/users/${userId}`).expect(200);
    await request(app.getHttpServer()).post('/api/users').send({name:'Other',email:'alice@example.com'}).expect(409);
  });
  it('creates admin membership, slug, lists, searches and retrieves', async () => {
    const c = await create().expect(201);
    expect(c.body.slug).toBe('umoja-developers');
    expect(await db.collection('memberships').findOne({role:'admin'})).toBeTruthy();
    await request(app.getHttpServer()).get('/api/communities').expect(200,[c.body]);
    await request(app.getHttpServer()).get('/api/communities?search=DEVelop').expect(200,[c.body]);
    await request(app.getHttpServer()).get(`/api/communities/${c.body.id}`).expect(200,c.body);
    await create().expect(409);
  });
  it('joins once and rejects duplicate membership', async () => {
    const c = await create().expect(201);
    const u = await request(app.getHttpServer()).post('/api/users').send({name:'Bob',email:'bob@example.com'}).expect(201);
    const join = () => request(app.getHttpServer()).post(`/api/communities/${c.body.id}/members`).send({userId:u.body._id});
    const m = await join().expect(201); expect(m.body.role).toBe('member'); await join().expect(409);
  });
  it('rejects invalid ids, missing records and unauthorized properties', async () => {
    await request(app.getHttpServer()).get('/api/communities/bad').expect(400);
    await request(app.getHttpServer()).get('/api/communities/000000000000000000000001').expect(404);
    await request(app.getHttpServer()).post('/api/communities').send({...sample,userId,role:'admin'}).expect(400);
    await request(app.getHttpServer()).post('/api/communities').send({...sample,userId:'bad'}).expect(400);
  });
});
