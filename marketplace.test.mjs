import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

test('los scripts del index compilan', async () => {
  const html = await readFile(new URL('./index.html', import.meta.url), 'utf8');
  for (const [, code] of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)) {
    if (code.trim()) assert.doesNotThrow(() => new vm.Script(code));
  }
  assert.ok(html.includes('const DEFAULT_PROPERTIES = '));
});
