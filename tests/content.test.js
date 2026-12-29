import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { FORTUNES, SHOP } from '../web/js/content.js';
import { SPRITES } from '../web/js/sprites.js';
import { defaults } from '../web/js/state.js';

test('every fortune is complete and has a known rank', () => {
  for (const { rank, title, poem, advice } of FORTUNES) {
    assert.ok(['Thượng thượng', 'Thượng', 'Trung', 'Hạ'].includes(rank), title);
    assert.equal(poem.split('\n').length, 2, title);
    assert.match(advice, /^Hợp: .+\. Kỵ: .+\.$/, title);
  }
});

test('shop ids are unique and fit an existing slot', () => {
  assert.equal(new Set(SHOP.map((item) => item.id)).size, SHOP.length);
  for (const item of SHOP) assert.ok(item.slot in defaults().eq, item.id);
});

test('every sprite the game loads exists', () => {
  for (const name of SPRITES) {
    assert.ok(existsSync(new URL(`../web/sprites/${name}.png`, import.meta.url)), name);
  }
});
