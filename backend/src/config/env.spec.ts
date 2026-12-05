import { describe, expect, it } from 'vitest';

import { loadConfig } from './env.js';

const valid = { DATABASE_URL: 'postgresql://user:pass@localhost:5440/db' };

describe('loadConfig', () => {
  it('applies defaults', () => {
    expect(loadConfig(valid)).toEqual({ ...valid, NODE_ENV: 'development', PORT: 3000 });
  });

  it('refuses to start without a required variable and names it', () => {
    expect(() => loadConfig({})).toThrow(/DATABASE_URL/);
  });

  it('refuses a malformed value and names it', () => {
    expect(() => loadConfig({ ...valid, PORT: 'not-a-port' })).toThrow(/PORT/);
    expect(() => loadConfig({ DATABASE_URL: 'https://example.com' })).toThrow(/DATABASE_URL/);
  });
});
