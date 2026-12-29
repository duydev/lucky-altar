import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SHOP } from '../web/js/content.js';
import { buyOrEquip, dayKey, defaults, restore, startDay } from '../web/js/state.js';

const item = (id) => SHOP.find((entry) => entry.id === id);

test('restore falls back to defaults for missing or broken saves', () => {
  for (const saved of [null, undefined, 'text', 42]) assert.deepEqual(restore(saved), defaults());
});

test('restore keeps progress from saves that lack newer fields', () => {
  const state = restore({ cd: 12, eq: { bg: 'bg-tet' } });
  assert.equal(state.cd, 12);
  assert.equal(state.eq.bg, 'bg-tet');
  assert.equal(state.eq.smoke, 'sm-white');
  assert.deepEqual(state.nhang, [0, 0, 0]);
});

test('restore drops equipped items that no longer exist', () => {
  assert.equal(restore({ eq: { bg: 'bg-removed' } }).eq.bg, 'bg-night');
});

test('a day is counted once and gives the bonus', () => {
  const state = defaults();
  const now = new Date(2026, 0, 15, 9);
  assert.equal(startDay(state, now), true);
  assert.equal(startDay(state, now), false);
  assert.deepEqual([state.streak, state.cd, state.tong], [1, 10, 10]);
});

test('the streak grows on consecutive days, across months, and resets after a gap', () => {
  const state = defaults();
  startDay(state, new Date(2026, 0, 31, 23));
  startDay(state, new Date(2026, 1, 1, 8));
  assert.equal(state.streak, 2);
  startDay(state, new Date(2026, 1, 3, 8));
  assert.equal(state.streak, 1);
});

test('dayKey keeps the unpadded format used by existing saves', () => {
  assert.equal(dayKey(new Date(2026, 0, 5)), '2026-1-5');
});

test('buying charges once, then only equips', () => {
  const state = { ...defaults(), cd: 100 };
  assert.equal(buyOrEquip(state, item('bg-wood')), 'bought');
  assert.equal(state.cd, 40);
  buyOrEquip(state, item('bg-night'));
  assert.equal(buyOrEquip(state, item('bg-wood')), 'equipped');
  assert.equal(state.cd, 40);
  assert.equal(state.eq.bg, 'bg-wood');
});

test('an item that is too expensive changes nothing', () => {
  const state = defaults();
  assert.equal(buyOrEquip(state, item('bg-tet')), 'poor');
  assert.deepEqual(state, defaults());
});

test('lanterns can be taken off again', () => {
  const state = { ...defaults(), cd: 200 };
  buyOrEquip(state, item('lantern'));
  assert.equal(state.eq.lantern, 'lantern');
  buyOrEquip(state, item('lantern'));
  assert.equal(state.eq.lantern, '');
});
