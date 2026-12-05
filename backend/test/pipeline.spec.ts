import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  type INestApplication,
  Post,
  Query,
} from '@nestjs/common';
import { DiscoveryService, MetadataScanner, Reflector } from '@nestjs/core';
import { errorBodySchema, type PaginationQuery, paginationQuerySchema } from '@tahiph/contracts';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { z } from 'zod';

import { findUndeclaredRoutes, Public } from '../src/common/access/access.js';
import { AppError } from '../src/common/errors/app-error.js';
import { Paginated } from '../src/common/response/response.interceptor.js';
import { ZodPipe } from '../src/common/validation/zod.pipe.js';
import { createTestApp } from './create-test-app.js';

const nameSchema = z.strictObject({ name: z.string().min(2) });

@Controller('probe')
class ProbeController {
  @Public()
  @Post('validate')
  validate(@Body(new ZodPipe(nameSchema)) body: z.infer<typeof nameSchema>) {
    return body;
  }

  @Public()
  @Get('list')
  list(@Query(new ZodPipe(paginationQuerySchema)) query: PaginationQuery) {
    return new Paginated(['a', 'b'], query.page, query.pageSize, 42);
  }

  @Public()
  @Get('boom')
  boom(): never {
    throw new Error('secret internals: SELECT * FROM users');
  }

  @Public()
  @Get('app-error')
  appError(): never {
    throw new AppError('SLUG_TAKEN', 'This address is already taken.');
  }

  @Public()
  @Delete('nothing')
  @HttpCode(204)
  nothing(): void {}

  @Get('undeclared')
  undeclared() {
    return 'should never be reachable';
  }
}

function undeclaredRoutes(app: INestApplication): string[] {
  return findUndeclaredRoutes(
    app.get(DiscoveryService),
    app.get(MetadataScanner),
    app.get(Reflector),
  );
}

describe('request pipeline', () => {
  let app: INestApplication<App>;
  const api = () => request(app.getHttpServer());

  beforeAll(async () => {
    app = await createTestApp([ProbeController]);
  });
  afterAll(() => app.close());

  it('health returns 200, the data wrapper, and a request ID', async () => {
    const response = await api().get('/api/v1/health').expect(200);
    expect(response.body).toEqual({ data: { status: 'ok' } });
    expect(response.headers['x-request-id']).toMatch(/^[0-9a-f-]{36}$/);
  });

  it('ignores a request ID sent by the caller', async () => {
    const response = await api().get('/api/v1/health').set('x-request-id', 'forged');
    expect(response.headers['x-request-id']).not.toBe('forged');
  });

  it('wraps a list in data and meta', async () => {
    const response = await api().get('/api/v1/probe/list?page=2&pageSize=10').expect(200);
    expect(response.body).toEqual({
      data: ['a', 'b'],
      meta: { page: 2, pageSize: 10, total: 42, totalPages: 5 },
    });
  });

  it('returns 204 with no body when there is nothing to return', async () => {
    const response = await api().delete('/api/v1/probe/nothing').expect(204);
    expect(response.text).toBe('');
  });

  it('accepts a valid body', async () => {
    const response = await api().post('/api/v1/probe/validate').send({ name: 'Maria' }).expect(201);
    expect(response.body).toEqual({ data: { name: 'Maria' } });
  });

  it('refuses unknown body fields with VALIDATION_FAILED', async () => {
    const response = await api()
      .post('/api/v1/probe/validate')
      .send({ name: 'Maria', tenantId: 'other-tenant' })
      .expect(400);
    const { error } = errorBodySchema.parse(response.body);
    expect(error.code).toBe('VALIDATION_FAILED');
    expect(error.details).toEqual([
      { field: 'tenantId', code: 'UNKNOWN_FIELD', message: 'This field is not accepted.' },
    ]);
    expect(error.requestId).toBe(response.headers['x-request-id']);
  });

  it('names the field that failed validation', async () => {
    const response = await api().post('/api/v1/probe/validate').send({ name: 'M' }).expect(400);
    const { error } = errorBodySchema.parse(response.body);
    expect(error.details?.[0]?.field).toBe('name');
  });

  it('refuses unknown and invalid query parameters', async () => {
    await api().get('/api/v1/probe/list?surprise=1').expect(400);
    await api().get('/api/v1/probe/list?pageSize=101').expect(400);
  });

  it('uses the standard error body for an unreadable body', async () => {
    const response = await api()
      .post('/api/v1/probe/validate')
      .set('content-type', 'application/json')
      .send('{not json')
      .expect(400);
    expect(errorBodySchema.parse(response.body).error.code).toBe('VALIDATION_FAILED');
  });

  it('uses the standard error body for an unknown route', async () => {
    const response = await api().get('/api/v1/no-such-route').expect(404);
    expect(errorBodySchema.parse(response.body).error.code).toBe('NOT_FOUND');
  });

  it('maps an application error to its status and code', async () => {
    const response = await api().get('/api/v1/probe/app-error').expect(409);
    expect(errorBodySchema.parse(response.body).error).toMatchObject({
      code: 'SLUG_TAKEN',
      message: 'This address is already taken.',
    });
  });

  it('hides internals of an unexpected error and gives a request ID', async () => {
    const response = await api().get('/api/v1/probe/boom').expect(500);
    const { error } = errorBodySchema.parse(response.body);
    expect(error.code).toBe('INTERNAL_ERROR');
    expect(error.requestId).toBe(response.headers['x-request-id']);
    expect(JSON.stringify(response.body)).not.toMatch(/secret|SELECT|users/);
  });

  it('refuses a route that has no access declaration', async () => {
    const response = await api().get('/api/v1/probe/undeclared').expect(401);
    expect(errorBodySchema.parse(response.body).error.code).toBe('UNAUTHENTICATED');
  });

  it('reports a route that has no access declaration', () => {
    expect(undeclaredRoutes(app)).toEqual(['ProbeController.undeclared']);
  });
});

describe('route coverage', () => {
  it('every route of the real application declares who may call it', async () => {
    const app = await createTestApp();
    expect(undeclaredRoutes(app)).toEqual([]);
    await app.close();
  });
});
