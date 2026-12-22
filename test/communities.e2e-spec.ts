import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/configure-app';

describe('Communities API', () => {
  let app: INestApplication;
  const sample = { name: 'Umoja Developers', description: 'Learn together', type: 'Technology' };
  beforeEach(async () => {
    const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = module.createNestApplication();
    configureApp(app);
    await app.init();
  });
  afterEach(async () => { await app.close(); });
  const create = (body = sample) => request(app.getHttpServer()).post('/api/communities').send(body);
  it('lists an initially empty array', async () => {
    await request(app.getHttpServer()).get('/api/communities').expect(200, []);
  });
  it('creates a community and retrieves it by id', async () => {
    const res = await create().expect(201);
    expect(res.body).toMatchObject(sample);
    expect(res.body.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(new Date(res.body.createdAt).toISOString()).toBe(res.body.createdAt);
    await request(app.getHttpServer()).get(`/api/communities/${res.body.id}`).expect(200, res.body);
  });
  it('lists all and filters by case-insensitive name substring', async () => {
    const a = await create().expect(201);
    const b = await create({ ...sample, name: 'Farmers', description: 'Developers welcome' }).expect(201);
    await request(app.getHttpServer()).get('/api/communities').expect(200, [a.body, b.body]);
    await request(app.getHttpServer()).get('/api/communities').query({ search: '  DEVelop  ' }).expect(200, [a.body]);
    await request(app.getHttpServer()).get('/api/communities').query({ search: 'missing' }).expect(200, []);
    await request(app.getHttpServer()).get('/api/communities?search=').expect(200, [a.body, b.body]);
  });
  it('returns 404 for missing community', async () => {
    await request(app.getHttpServer()).get('/api/communities/missing').expect(404);
  });
  it('rejects invalid bodies', async () => {
    await create({ ...sample, name: '   ' }).expect(400);
    await request(app.getHttpServer()).post('/api/communities').send({ name: 'Only name' }).expect(400);
    await request(app.getHttpServer()).post('/api/communities').send({ ...sample, id: 'fake' }).expect(400);
  });
  it('requires the global api prefix', async () => {
    await request(app.getHttpServer()).get('/communities').expect(404);
  });
});
