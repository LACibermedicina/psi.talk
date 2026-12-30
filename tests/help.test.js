import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const rd = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
test('a ajuda nunca abre sozinha', () => {
  for (const f of ['public/help.js', 'public/leve.js', 'public/app.js', 'public/ui2.js', 'scripts/demo/guia.js', 'scripts/demo/base.html']) assert.doesNotMatch(rd(f), /setTimeout\(\s*(\(\)\s*=>\s*)?HELP|HELP\.run\(/, f);
  assert.doesNotMatch(rd('demo/index.html'), /HELP\.run\(/);
});
