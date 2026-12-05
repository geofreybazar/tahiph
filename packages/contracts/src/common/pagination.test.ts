import assert from 'node:assert/strict';
import { test } from 'node:test';

import { DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE, paginationQuerySchema } from './pagination.ts';

test('uses defaults when nothing is given', () => {
  assert.deepEqual(paginationQuerySchema.parse({}), { page: 1, pageSize: DEFAULT_PAGE_SIZE });
});

test('reads numbers from query strings', () => {
  assert.deepEqual(paginationQuerySchema.parse({ page: '3', pageSize: '50' }), {
    page: 3,
    pageSize: 50,
  });
});

test('refuses a page below 1 and a page size above the maximum', () => {
  assert.equal(paginationQuerySchema.safeParse({ page: '0' }).success, false);
  assert.equal(
    paginationQuerySchema.safeParse({ pageSize: String(MAX_PAGE_SIZE + 1) }).success,
    false,
  );
  assert.equal(paginationQuerySchema.safeParse({ page: 'abc' }).success, false);
});

test('refuses an unknown parameter', () => {
  assert.equal(paginationQuerySchema.safeParse({ page: '1', surprise: 'x' }).success, false);
});
