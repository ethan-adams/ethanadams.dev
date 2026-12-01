import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const dir = new URL('../.github/workflows/', import.meta.url);
const files = readdirSync(dir).filter((f) => /\.ya?ml$/.test(f));
const read = (f) => readFileSync(new URL(f, dir), 'utf8');

test('every action is pinned to a full commit SHA', () => {
  assert.ok(files.length > 0);
  for (const f of files) {
    const uses = [...read(f).matchAll(/^\s*(?:-\s*)?uses:\s*(\S+)/gm)].map((m) => m[1]);
    assert.ok(uses.length > 0, `${f} has no uses lines`);
    for (const ref of uses) {
      if (ref.startsWith('./')) continue;
      assert.match(ref, /@[0-9a-f]{40}$/, `${f}: ${ref} is not pinned to a commit SHA`);
    }
  }
});

test('workflows keep a read-only default token and never run on pull_request_target', () => {
  for (const f of files) {
    const text = read(f);
    assert.match(text, /^permissions:\n  contents: read$/m, `${f}: default token must be read-only`);
    assert.doesNotMatch(text, /pull_request_target|workflow_run|issue_comment/, `${f}: risky trigger`);
    assert.doesNotMatch(text, /\$\{\{\s*github\.(event|head_ref)/, `${f}: untrusted input in the workflow`);
  }
});
