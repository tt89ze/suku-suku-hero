import test from 'node:test';
import assert from 'node:assert/strict';
import { habits } from '../src/data/adventure.js';
import { createRound, finishLevel, flipCard, isUnlocked, placeFood, restoreLevels, sortItem } from '../src/systems/adventure.js';
import { plateSections } from '../src/data/adventure.js';
import { earnedStars, missPe, createPeSession } from '../src/systems/pe.js';

test('levels 4 to 6 unlock in order and only the best result counts', () => {
  const state = {};
  assert.equal(isUnlocked(state, 4), true);
  assert.equal(isUnlocked(state, 5), false);

  const market = createRound(4);
  assert.equal(market.items.filter(item => item.everyday).length, 5);
  while (!market.done) assert.equal(sortItem(market, market.items[market.index].everyday), 'right');
  assert.equal(finishLevel(state, market), 30);
  assert.equal(finishLevel(state, market), 30);
  assert.equal(earnedStars(state), 30);

  const plate = createRound(5);
  assert.equal(plate.tray.length, 8);
  for (const id of plate.tray) {
    for (const section of plateSections) if (placeFood(plate, id, section) === 'right') break;
  }
  assert.equal(plate.done, true);
  assert.ok(finishLevel(state, plate) > 0);

  const memory = createRound(6);
  for (const habit of habits) {
    const [first, second] = memory.cards.flatMap((card, index) => (card === habit ? [index] : []));
    assert.equal(flipCard(memory, first), 'open');
    assert.equal(flipCard(memory, second), 'right');
  }
  assert.equal(finishLevel(state, memory), 30);
  assert.deepEqual(restoreLevels(state.levels), state.levels);
  assert.equal(restoreLevels({ 5: 30 }), undefined);
});

test('a missed jump removes one jump but never goes below zero or affects practice', () => {
  const round = { ...createPeSession('a', 50), jumps: 2 };
  assert.equal(missPe(round), 1);
  assert.equal(round.jumps, 1);
  missPe(round);
  assert.equal(missPe(round), 0);
  assert.equal(round.jumps, 0);
  assert.equal(missPe({ ...createPeSession('b', 50, true), jumps: 2 }), 0);
});
