import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Regression: notifyTeam was called in the push worker without being imported.
// The ReferenceError only appears when a team day is due, so check statically.
test('notification loop imports every notifications function it calls', () => {
  const loop = readFileSync(new URL('../scripts/notification-loop.mjs', import.meta.url), 'utf8');
  const lib = readFileSync(new URL('../server/notifications.mjs', import.meta.url), 'utf8');
  const exported = [...lib.matchAll(/^export (?:async )?function (\w+)/gm)].map(m => m[1]);
  const importLine = loop.match(/import \{([^}]*)\} from '\.\.\/server\/notifications\.mjs'/);
  assert.ok(importLine, 'import from ../server/notifications.mjs missing');
  const imported = new Set(importLine[1].split(',').map(s => s.trim()));
  for (const name of exported) {
    if (new RegExp(`\\b${name}\\(`).test(loop)) assert.ok(imported.has(name), `${name} is called but not imported`);
  }
});
