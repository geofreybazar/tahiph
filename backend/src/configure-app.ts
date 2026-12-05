import type { INestApplication } from '@nestjs/common';

export const API_PREFIX = 'api/v1';

/** Settings shared by the real server and the tests, so tests exercise the real setup. */
export function configureApp(app: INestApplication): void {
  app.setGlobalPrefix(API_PREFIX);
}
