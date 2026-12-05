import type { INestApplication, Type } from '@nestjs/common';
import { DiscoveryModule } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import type { App } from 'supertest/types.js';

import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/configure-app.js';

/** Starts the real application, optionally with extra controllers used only by a test. */
export async function createTestApp(extraControllers: Type[] = []): Promise<INestApplication<App>> {
  const moduleRef = await Test.createTestingModule({
    // DiscoveryModule lets the route-coverage test list every route.
    imports: [AppModule, DiscoveryModule],
    controllers: extraControllers,
  }).compile();

  const app = moduleRef.createNestApplication<INestApplication<App>>({ logger: false });
  configureApp(app);
  await app.init();
  return app;
}
