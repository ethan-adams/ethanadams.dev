import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const config = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));
const rule = config.headers.find((h) => h.source === '/(.*)');
const header = (key) => rule.headers.find((h) => h.key === key)?.value ?? '';
const csp = Object.fromEntries(
  header('Content-Security-Policy')
    .split(';')
    .map((d) => d.trim().split(/\s+/))
    .map(([name, ...values]) => [name, values]),
);

test('security headers apply to every path', () => {
  assert.ok(rule, 'no header rule for /(.*)');
  assert.equal(header('X-Content-Type-Options'), 'nosniff');
  assert.equal(header('X-Frame-Options'), 'DENY');
});

test('the policy allows no inline or wildcard script and locks the fallbacks', () => {
  assert.deepEqual(csp['default-src'], ["'self'"]);
  assert.deepEqual(csp['script-src'], ["'self'"]);
  assert.deepEqual(csp['object-src'], ["'none'"]);
  assert.deepEqual(csp['base-uri'], ["'self'"]);
  assert.deepEqual(csp['form-action'], ["'none'"]);
  assert.deepEqual(csp['frame-ancestors'], ["'none'"]);
  for (const [name, values] of Object.entries(csp)) {
    for (const v of values) {
      assert.doesNotMatch(v, /unsafe-|\*|^https?:$/, `${name} has a loose source: ${v}`);
    }
  }
});
