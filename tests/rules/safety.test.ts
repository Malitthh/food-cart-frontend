import { afterEach, describe, expect, it, vi } from 'vitest';
import { demoAccounts } from '@/features/account/demo';
import { contentPolicy } from '@/lib/content-policy';

vi.mock('server-only', () => ({}));

describe('R3 the made-up people of the demo stay in the demo', () => {
  afterEach(() => vi.unstubAllEnvs());

  it.each([undefined, '', 'false', '1', 'yes'])('are not listed when the setting is %j', (setting) => {
    vi.stubEnv('SHOW_DEMO_ACCOUNTS', setting);
    expect(demoAccounts()).toEqual([]);
  });

  it('are listed, one for each role, when the demo is on', () => {
    vi.stubEnv('SHOW_DEMO_ACCOUNTS', 'true');
    expect(new Set(demoAccounts().map(({ email }) => email)).size).toBe(6);
  });
});

describe('R7 a script in a text of somebody else does not run', () => {
  const scripts = (isDev: boolean) => contentPolicy('abc', isDev).match(/script-src ([^;]+)/)?.[1];

  it('allows only scripts with the word of this answer', () => {
    expect(scripts(false)).toBe("'self' 'nonce-abc' 'strict-dynamic'");
  });

  it('is looser only on the computer of a developer', () => {
    expect(scripts(true)).toContain("'unsafe-eval'");
  });
});
