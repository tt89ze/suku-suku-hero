import test from 'node:test';
import assert from 'node:assert/strict';
import { habits } from '../src/data/adventure.js';
import { createRound, finishLevel, flipCard, isUnlocked, placeFood, restoreLevels, sortItem } from '../src/systems/adventure.js';
import { plateSections } from '../src/data/adventure.js';
import { earnedStars, missPe, createPeSession, createShootout, judgeShot, scoreShot, peFrame } from '../src/systems/pe.js';
import { junkCount } from '../src/systems/breakfast.js';
import { heroSvg } from '../src/characters/avatar.js';
import { defaultHero } from '../src/characters/options.js';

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

test('ball games stop when energy is full and sometimes foods change the body', () => {
  const game = createShootout(90);
  assert.equal(judgeShot('basketball', { x: 500, y: 220 }, 500), 'goal');
  assert.equal(judgeShot('basketball', { x: 800, y: 220 }, 500), 'wide');
  assert.equal(judgeShot('football', { x: 500, y: 300 }, 500), 'saved');
  assert.equal(judgeShot('football', { x: 300, y: 300 }, 600), 'goal');
  assert.equal(judgeShot('football', { x: 750, y: 300 }, 500), 'post');
  for (const _ of [1, 2, 3]) scoreShot(game, true);
  assert.equal(game.done, true);
  assert.equal(game.energy, 100);
  assert.equal(junkCount(['wrapped-candy', 'soda', 'rice', 'fried']), 3);
  assert.notEqual(heroSvg(defaultHero, { plump: 1 }), heroSvg(defaultHero));
  const full = { ...createPeSession('c', 100), jumps: 5, elapsed: 6000 };
  assert.equal(peFrame(full).finished, true);
});

test('PE classes make a heavy hero lighter a little at a time', async () => {
  const { bodyPoints } = await import('../src/systems/progress.js');
  const state = { journey: { id: 'a' }, breakfast: { last: { bites: Array(8).fill('rice') } } };
  assert.deepEqual(bodyPoints(state), { before: 3, after: 3 });
  state.pe = { journey: 'a', last: { jumps: 5, rounds: 1 } };
  assert.deepEqual(bodyPoints(state), { before: 3, after: 2 });
  state.pe.last.rounds = 3;
  assert.deepEqual(bodyPoints(state), { before: 1, after: 0 });
  state.pe.journey = 'old';
  assert.equal(bodyPoints(state).after, 3);
});
