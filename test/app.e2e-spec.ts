import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';

import { AppModule } from '../src/app.module.js';
import { SearchService } from '../src/controllers/search/index.js';
import { PRODUCTION_ORIGIN } from '../src/infrastructure/cors/index.js';
import { setupApp } from '../src/setup-app.js';

const EVIL = 'https://evil.example';

describe('App security setup (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const module = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(SearchService)
      .useValue({
        search: async () => ({
          result: [],
          best: null,
          rating: null,
          requirements: null,
        }),
      })
      .compile();

    app = module.createNestApplication();
    setupApp(app, [PRODUCTION_ORIGIN]);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('serves GET /search to the production origin', async () => {
    await request(app.getHttpServer())
      .get('/search?q=doom')
      .set('Origin', PRODUCTION_ORIGIN)
      .expect(200);
  });

  it('answers the CORS preflight for the production origin', async () => {
    const response = await request(app.getHttpServer())
      .options('/search')
      .set('Origin', PRODUCTION_ORIGIN)
      .set('Access-Control-Request-Method', 'GET')
      .expect(204);

    expect(response.headers['access-control-allow-origin']).toBe(
      PRODUCTION_ORIGIN,
    );
  });

  it('blocks GET /search from a foreign origin', async () => {
    const response = await request(app.getHttpServer())
      .get('/search?q=doom')
      .set('Origin', EVIL)
      .expect(403);

    expect(response.body.message).toBe('Origin not allowed');
  });

  it('blocks GET /search without Origin', async () => {
    await request(app.getHttpServer()).get('/search?q=doom').expect(403);
  });

  it('routes a POST from the production origin as usual', async () => {
    await request(app.getHttpServer())
      .post('/search')
      .set('Origin', PRODUCTION_ORIGIN)
      .expect(404);
  });
});
