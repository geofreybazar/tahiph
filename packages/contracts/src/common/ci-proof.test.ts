import assert from 'node:assert/strict';
import { test } from 'node:test';

test('deliberate failure to prove CI turns red (removed in the next commit)', () => {
  assert.equal(1, 2);
});
