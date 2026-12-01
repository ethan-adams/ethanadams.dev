import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MAX_POINTS, MAX_TEXT, parseMetrics } from '../src/lib/metrics.ts';

const points = (n) => Array.from({ length: n }, (_, i) => ({ t: i, v: i % 7 }));
const series = (n = 3) => ({ unit: 'x', latest: 1, points: points(n) });
const good = () => ({
  windowMinutes: 180,
  updatedAt: '2026-01-01T00:00:00Z',
  lightsail: { name: 'box', state: 'running', bundle: 'b', region: 'r', cpu: series(), netIn: series(), netOut: series() },
});

test('a well formed response passes through', () => {
  const out = parseMetrics(good());
  assert.equal(out.lightsail.name, 'box');
  assert.equal(out.lightsail.cpu.points.length, 3);
  assert.equal(out.windowMinutes, 180);
});

test('a response with no usable lightsail object is rejected', () => {
  for (const bad of [null, 1, 'x', [], {}, { lightsail: null }, { lightsail: 'x' }, { lightsail: [] }]) {
    assert.throws(() => parseMetrics(bad));
  }
});

test('missing series become empty series instead of undefined', () => {
  const out = parseMetrics({ lightsail: { name: 'x', state: 'running' } });
  for (const key of ['cpu', 'netIn', 'netOut']) {
    assert.deepEqual(out.lightsail[key], { unit: '', latest: null, points: [] });
  }
});

test('wrong types are dropped, never passed on', () => {
  const data = good();
  data.windowMinutes = 'soon';
  data.updatedAt = { a: 1 };
  data.lightsail.name = { toString: 1 };
  data.lightsail.state = 7;
  data.lightsail.cpu = { latest: 'abc', points: 'zzz' };
  data.lightsail.netIn = { latest: Infinity, points: [null, 1, { t: '0', v: 1 }, { t: 1, v: NaN }, { t: 2, v: 3 }] };
  const out = parseMetrics(data);
  assert.equal(out.windowMinutes, 180);
  assert.equal(out.updatedAt, null);
  assert.equal(out.lightsail.name, 'portfolio-backend');
  assert.equal(out.lightsail.state, null);
  assert.deepEqual(out.lightsail.cpu, { unit: '', latest: null, points: [] });
  assert.deepEqual(out.lightsail.netIn, { unit: '', latest: null, points: [{ t: 2, v: 3 }] });
});

test('long series and long text are capped', () => {
  const data = good();
  data.lightsail.cpu.points = points(500_000);
  data.lightsail.name = 'n'.repeat(10_000);
  const out = parseMetrics(data);
  assert.equal(out.lightsail.cpu.points.length, MAX_POINTS);
  assert.equal(out.lightsail.cpu.points.at(-1).t, 499_999);
  assert.equal(out.lightsail.name.length, MAX_TEXT);
});
