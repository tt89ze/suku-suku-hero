import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { heroSvg, wearableThumbnail } from '../src/characters/avatar.js';
import { heroTypes, selectHeroType } from '../src/characters/options.js';
import { rewardHeadwear, rewardOutfit } from '../src/characters/reward-wearables.js';
import { heroHandSvg } from '../src/characters/hero-hand.js';
import { rewards, rewardById, rewardCategories } from '../src/data/rewards.js';
import { quizById } from '../src/data/quiz-questions.js';
import { peRules } from '../src/data/pe-rules.js';
import { mealEnergy, newMeal, platePortions } from '../src/systems/breakfast.js';
import { beginJourney, journeyComplete } from '../src/systems/journey.js';
import { advancePe, createPeSession, finishPe, initialPeEnergy, starBalance } from '../src/systems/pe.js';
import { createQuiz, nextQuestion, retryQuestion, submitAnswer } from '../src/systems/quiz.js';
import { confirmPurchase, emptyRoom, equipReward, isOwned, nearestPlacement, placeReward, purchaseStatus, rewardEquipment } from '../src/systems/reward-room.js';
import { resetHero, restore, SAVE_KEY } from '../src/systems/save.js';
import { rewardArtwork } from '../src/scenes/reward-artwork.js';
import { rewardPanel } from '../src/scenes/reward-view.js';
import { messages } from '../src/localization/index.js';

const roundTrip = state => restore(JSON.stringify(state));
const persist = () => true;
const funded = stars => restore(JSON.stringify({ version: 1, created: true, journey: { id: 'journey', previousStars: stars } }));
const buy = (state, id) => confirmPurchase(state, { id }, persist);

function earnedLevels(state, id) {
  state.breakfast = { active: null, last: { id, bites: ['rice'], rating: 1, reward: 10 }, earnedStars: 10 };
  let quiz = createQuiz(id, () => .999);
  for (const round of quiz.rounds) {
    const wrong = round.order.filter(answer => answer !== quizById.get(round.id).correct);
    quiz = nextQuestion(submitAnswer(retryQuestion(submitAnswer(quiz, wrong[0])), wrong[1]));
  }
  state.quiz = quiz;
  state.pe = { journey: id, active: null, last: null, earnedStars: 0, bonusAwarded: false };
}

function finish(state, id) {
  state.pe.active = createPeSession(id, 90);
  advancePe(state.pe.active, peRules.countdown + peRules.duration);
  return finishPe(state, id);
}

test('catalogue has configured prices, unique IDs, bilingual copy, original art and valid slots', () => {
  assert.equal(rewards.length, 31);
  assert.equal(new Set(rewards.map(item => item.id)).size, rewards.length);
  assert.deepEqual(rewards.map(item => item.price), [5, 10, 10, 15, 20, 20, 25, 30, 10, 15, 20, 10, 10, 15, 10, 15, 30, 35, 10, 15, 15, 20, 25, 10, 10, 5, 10, 15, 25, 20, 10]);
  for (const item of rewards) {
    assert.ok(rewardCategories.includes(item.category));
    assert.ok(['equipment', 'room', 'pet'].includes(item.type));
    assert.ok(item.name.en && item.name['zh-CN'] && item.detail.en && item.detail['zh-CN']);
    assert.ok(existsSync(new URL(`../src/art/rewards/${item.id}.svg`, import.meta.url)));
    if (item.type === 'room') assert.deepEqual(nearestPlacement(item, item.position), item.position);
    if (item.type === 'equipment') assert.equal(item.slot, item.category);
  }
});

test('all wearable items show one personalised hero and type-specific thumbnails in every list', () => {
  const items = rewards.filter(item => item.slot);
  const assets = { get: () => undefined };
  const state = funded(500);
  items.forEach(item => assert.equal(buy(state, item.id), 'saved'));
  assert.equal(equipReward(state, 'outfit', 'sporty', persist), 'saved');
  assert.equal(equipReward(state, 'hat', 'hero-cap', persist), 'saved');
  const room = structuredClone(state.room);
  const balance = starBalance(state);
  state.hero = { ...heroTypes.boy, skin: 4, hair: 3, hairColor: 2, pants: 1, shoes: 3, shoesColor: 5, equipment: room.equipment };
  for (const type of ['boy', 'girl']) {
    state.hero = selectHeroType(state.hero, type, true);
    const hero = roundTrip(state).hero;
    for (const item of items) {
      const look = item.slot === 'outfit' ? rewardOutfit : rewardHeadwear;
      assert.notDeepEqual(look('girl', item.id), look('boy', item.id));
      const thumbnail = wearableThumbnail(type, item.slot, item.id);
      assert.notEqual(wearableThumbnail('boy', item.slot, item.id), wearableThumbnail('girl', item.slot, item.id));
      const equipment = rewardEquipment(room.equipment, item.slot, item.id);
      assert.equal(equipment[item.slot], item.id);
      if (item.slot !== 'hat') assert.equal(equipment.hat, item.slot === 'accessory' ? undefined : room.equipment.hat);
      if (item.slot !== 'outfit') assert.equal(equipment.outfit, room.equipment.outfit);
      const preview = heroSvg({ ...hero, equipment });
      for (const text of Object.values(messages)) {
        for (const panel of ['shop', 'inventory', 'wardrobe']) {
          const kind = panel === 'shop' ? 'shop' : 'try';
          const html = rewardPanel(text, { panel, filter: 'all', dialog: { kind, id: item.id } }, state, assets);
          const dialog = html.split('<dialog')[1];
          const artwork = dialog.match(/class="reward-dialog-art reward-character-preview"[^>]*>([\s\S]*?)<\/div>/)[1].trim();
          assert.equal(artwork, preview);
          assert.ok(html.includes(thumbnail));
          assert.doesNotMatch(dialog, /<figcaption>/);
        }
      }
      assert.equal(buy(state, item.id), 'owned');
    }
    assert.deepEqual(state.room, room);
    assert.equal(starBalance(state), balance);
  }
});

test('all fifteen room and pet rewards still use standalone artwork in both locales', () => {
  const state = funded(500);
  const assets = { get: id => ({ src: `/${id}.svg` }) };
  const items = rewards.filter(item => !item.slot);
  assert.equal(items.length, 15);
  for (const item of items) {
    for (const text of Object.values(messages)) {
      const dialog = rewardPanel(text, { panel: 'shop', filter: 'all', dialog: { kind: 'shop', id: item.id } }, state, assets).split('<dialog')[1];
      assert.ok(dialog.includes(`src="/reward-${item.id}.svg"`));
      assert.doesNotMatch(dialog, /reward-character-preview/);
    }
  }
});

test('confirming an exact-balance purchase commits ownership and deduction together once', () => {
  const state = funded(5);
  const order = { id: 'colour-clip' };
  let receipt;
  assert.equal(confirmPurchase(state, order, candidate => {
    assert.equal(starBalance(state), 5);
    assert.equal(starBalance(candidate), 0);
    receipt = JSON.stringify(candidate);
    return true;
  }), 'saved');
  assert.equal(starBalance(state), 0);
  assert.equal(confirmPurchase(state, order, persist), 'invalid');
  assert.equal(buy(state, 'colour-clip'), 'owned');
  assert.equal(buy(state, 'rug'), 'insufficient');
  assert.equal(buy(state, 'toString'), 'invalid');
  assert.equal(starBalance(restore(receipt)), 0);
  assert.ok(isOwned(restore(receipt).room, 'colour-clip'));
});

test('cancellation, invalid price and storage failure preserve all stars and ownership', () => {
  const state = funded(35);
  assert.equal(confirmPurchase(state, { id: 'kitten', used: true }, () => assert.fail()), 'invalid');
  assert.equal(confirmPurchase(state, { id: 'kitten' }, () => false), 'storage');
  assert.equal(starBalance(state), 35);
  assert.ok(!isOwned(state.room, 'kitten'));
  const item = rewardById.kitten;
  const price = item.price;
  try {
    item.price = -1;
    assert.equal(purchaseStatus(state, item.id), 'invalid');
  } finally {
    item.price = price;
  }
  assert.equal(buy(state, 'kitten'), 'saved');
  assert.equal(buy(state, 'puppy'), 'insufficient');
});

test('wardrobe applies purchased layers and sleeves, resolves hat conflicts and restores free options', () => {
  const state = funded(50);
  const original = heroSvg(state.hero);
  assert.equal(equipReward(state, 'outfit', 'sporty', persist), 'invalid');
  for (const item of ['sporty', 'baseball-cap', 'colour-clip']) assert.equal(buy(state, item), 'saved');
  assert.equal(equipReward(state, 'outfit', 'sporty', persist), 'saved');
  assert.match(heroSvg(state.hero), /#65c6b4/);
  assert.match(heroHandSvg(state.hero), /#65c6b4/);
  assert.equal(equipReward(state, 'accessory', 'colour-clip', persist), 'saved');
  assert.equal(equipReward(state, 'hat', 'baseball-cap', persist), 'saved');
  assert.deepEqual(state.room.equipment, { outfit: 'sporty', hat: 'baseball-cap' });
  assert.deepEqual(roundTrip(state).hero.equipment, state.room.equipment);
  assert.equal(equipReward(state, 'hat', null, persist), 'saved');
  assert.equal(equipReward(state, 'outfit', null, persist), 'saved');
  assert.equal(heroSvg(state.hero), original);
  assert.equal(starBalance(state), 15);
  assert.ok(isOwned(state.room, 'colour-clip'));
});

test('a decoration stays unique, moves only within its areas and can be returned to inventory', () => {
  const state = funded(20);
  assert.equal(placeReward(state, 'rug', [.4, .86], persist), 'invalid');
  buy(state, 'rug');
  for (const point of [[.2, .3], [Infinity, .8], [1.01, .8], [-.01, .8], [.5], { x: .5, y: .9 }]) {
    assert.equal(placeReward(state, 'rug', point, persist), 'invalid');
  }
  assert.equal(placeReward(state, 'rug', [.4, .86], persist), 'saved');
  assert.equal(placeReward(state, 'rug', [.5564, .88], persist), 'saved');
  assert.deepEqual(roundTrip(state).room.placed, { rug: [.556, .88] });
  assert.equal(placeReward(state, 'rug', null, persist), 'saved');
  assert.deepEqual(state.room.placed, {});
  assert.equal(starBalance(state), 10);
  assert.ok(isOwned(state.room, 'rug'));
});

test('owned pets can share the room, move independently and keep their positions after reload', () => {
  const state = funded(65);
  assert.equal(placeReward(state, 'puppy', rewardById.puppy.position, persist), 'invalid');
  buy(state, 'kitten');
  buy(state, 'puppy');
  assert.equal(placeReward(state, 'kitten', rewardById.kitten.position, persist), 'saved');
  assert.equal(placeReward(state, 'puppy', rewardById.puppy.position, persist), 'saved');
  assert.equal(placeReward(state, 'puppy', [.16, .83], persist), 'saved');
  assert.equal(placeReward(state, 'puppy', [.16, .3], persist), 'invalid');
  assert.deepEqual(roundTrip(state).room.pets, { kitten: rewardById.kitten.position, puppy: [.16, .83] });
  const assets = { get: () => undefined };
  for (const locale of ['en', 'zh-CN']) {
    const ui = { panel: 'inventory', filter: 'pet' };
    const panel = rewardPanel(messages[locale], ui, state, assets);
    const artwork = rewardArtwork(messages[locale], ui, state, assets);
    assert.equal([...panel.matchAll(/data-reward-action="dismiss"/g)].length, 2);
    assert.doesNotMatch(panel, /data-reward-action="edit"/);
    assert.equal([...artwork.matchAll(/data-reward-action="pet-hello"/g)].length, 2);
    assert.doesNotMatch(artwork, /data-room-item="(?:kitten|puppy)"/);
  }
  assert.equal(placeReward(state, 'kitten', null, persist), 'saved');
  assert.deepEqual(state.room.pets, { puppy: [.16, .83] });
  assert.deepEqual(Object.keys(state.room.owned), ['kitten', 'puppy']);
  const legacyRoom = { owned: state.room.owned, pet: 'kitten' };
  assert.deepEqual(roundTrip({ ...state, room: legacyRoom }).room.pets, { kitten: rewardById.kitten.position });
  assert.deepEqual(roundTrip({ ...state, room: { ...legacyRoom, pets: {} } }).room.pets, {});
});

test('a new journey keeps purchased items and starts fresh with its own stars and bonus', () => {
  const old = funded(0);
  earnedLevels(old, 'journey');
  assert.equal(finish(old, 'first-pe').bonus, 10);
  assert.equal(starBalance(old), 35);
  assert.equal(journeyComplete(old), true);
  buy(old, 'rug');
  buy(old, 'sporty');
  placeReward(old, 'rug', [.44, .9], persist);
  equipReward(old, 'outfit', 'sporty', persist);
  assert.equal(finish(old, 'isolated-pe').bonus, 0);
  old.room.visited = true;
  assert.equal(starBalance(old), 10);
  old.language = 'zh-CN';
  old.audio.music = false;
  const before = roundTrip(old);
  assert.equal(beginJourney(old, () => false, 'next'), false);
  assert.equal(journeyComplete(old), true);
  assert.deepEqual(old.room, before.room);
  let saved;
  assert.equal(beginJourney(old, candidate => {
    saved = roundTrip(candidate);
    return true;
  }, 'next'), true);
  assert.equal(old.journey.completedCount, 1);
  assert.equal(old.journey.lastCompletedId, 'journey');
  assert.equal(old.journey.id, 'next');
  assert.equal(starBalance(old), 0);
  assert.deepEqual(saved.room, { ...before.room, visited: false });
  assert.deepEqual(old.room, saved.room);
  assert.deepEqual(old.hero, before.hero);
  assert.deepEqual(saved.hero, before.hero);
  assert.deepEqual(old.audio, before.audio);
  assert.equal(old.language, 'zh-CN');
  assert.ok(!old.breakfast && !old.quiz && !old.pe);
  assert.equal(finishPe(old, 'first-pe'), undefined);
  earnedLevels(old, 'next');
  assert.equal(finish(old, 'new-pe').bonus, 10);
  const restored = roundTrip(old);
  assert.equal(starBalance(restored), 35);
  assert.equal(finish(restored, 'replay').bonus, 0);
  assert.equal(starBalance(restored), 40);
});

test('Play Again saves placed decorations, plants and invited pets for the next run', () => {
  const state = funded(100);
  earnedLevels(state, 'journey');
  finish(state, 'first-pe');
  state.room.visited = true;
  const placements = {
    rug: [.46, .88], 'potted-plant': [.85, .62], kitten: [.65, .83], puppy: [.31, .85],
  };
  for (const [id, point] of Object.entries(placements)) {
    assert.equal(buy(state, id), 'saved');
    assert.equal(placeReward(state, id, point, persist), 'saved');
  }
  const before = roundTrip(state);
  let saved;
  assert.equal(beginJourney(state, candidate => {
    saved = roundTrip(candidate);
    return true;
  }, 'replay', { morningScene: 'S4' }), true);
  assert.deepEqual(saved.room.placed, before.room.placed);
  assert.deepEqual(saved.room.pets, before.room.pets);
  assert.deepEqual(saved.room.owned, before.room.owned);
  assert.equal(saved.room.visited, false);
  assert.equal(saved.pe, undefined);
  assert.equal(saved.journey.id, 'replay');
  assert.equal(saved.journey.morningScene, 'S4');
  assert.equal(starBalance(saved), 0);
});

test('repeated journey resets keep the exact room, including deliberate removals, until a full reset', t => {
  const state = funded(500);
  const items = rewards.filter(item => !item.slot);
  for (const item of items) {
    assert.equal(buy(state, item.id), 'saved');
    assert.equal(placeReward(state, item.id, item.position, persist), 'saved');
  }
  assert.equal(buy(state, 'berry-beanie'), 'saved');
  assert.equal(equipReward(state, 'hat', 'berry-beanie', persist), 'saved');
  for (const id of ['poster', 'sunflower', 'puppy']) assert.equal(placeReward(state, id, null, persist), 'saved');
  const room = structuredClone(state.room);
  const map = new Map();
  const storage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { setItem: (key, value) => map.set(key, value) } });
  t.after(() => {
    if (storage) Object.defineProperty(globalThis, 'localStorage', storage);
    else delete globalThis.localStorage;
  });
  for (const [index, morningScene] of ['S2', 'S4', 'S2', 'S4'].entries()) {
    assert.equal(beginJourney(state, persist, 'new-' + index, { morningScene }), true);
    assert.deepEqual(roundTrip(state).room, room);
    assert.equal(state.journey.morningScene, morningScene);
    assert.equal(starBalance(state), 0);
  }
  assert.deepEqual(Object.keys(state.room.placed).sort(), ['balloons', 'basketball', 'fishbowl', 'football', 'fruit-bowl', 'kite', 'lamp', 'potted-plant', 'robot', 'rug', 'teddy']);
  assert.deepEqual(Object.keys(state.room.pets), ['kitten']);
  resetHero(state);
  const after = restore(map.get(SAVE_KEY));
  assert.equal(after.created, false);
  assert.deepEqual(after.room, emptyRoom());
});

test('a saved journey ID excludes old breakfast, classroom and PE progress', () => {
  const old = funded(0);
  earnedLevels(old, 'journey');
  old.breakfast.active = { ...newMeal('unfinished'), bites: ['rice', 'fish'], pending: 'bread', drink: 'soda' };
  old.pe.active = createPeSession('old-rope', 80);
  advancePe(old.pe.active, peRules.countdown + 1000);

  const resumed = roundTrip({ ...old, breakfast: { ...old.breakfast, active: null } });
  assert.equal(resumed.quiz.index, 5);
  assert.equal(resumed.pe.active.elapsed, peRules.countdown + 1000);

  const fresh = roundTrip({ ...old, journey: { id: 'new' } });
  assert.equal(fresh.journey.id, 'new');
  assert.equal(fresh.breakfast, undefined);
  assert.equal(fresh.quiz, undefined);
  assert.equal(fresh.pe, undefined);
  const meal = newMeal(fresh.journey.id);
  assert.equal(mealEnergy(meal), 0);
  assert.deepEqual(platePortions(meal, true), { grain: 0, protein: 0, vegetable: 0, fruit: 0, sometimes: 0, drink: 0 });
  const quiz = createQuiz(meal.id);
  assert.equal(quiz.index, 0);
  assert.equal(quiz.rounds.length, 5);
  assert.ok(quiz.rounds.every(round => round.attempts.length === 0));
  const rope = createPeSession('new-rope', initialPeEnergy(meal));
  assert.equal(rope.energy, 0);
  assert.equal(rope.elapsed, 0);
  assert.equal(rope.jumps, 0);
});

test('an unfinished breakfast resumes on reload and clears on New Journey', () => {
  const state = funded(0);
  state.breakfast = { active: { id: 'journey', bites: ['rice', 'fish'], pending: 'bread' }, last: null, earnedStars: 0 };
  const resumed = roundTrip(state);
  assert.equal(mealEnergy(resumed.breakfast.active), 50);
  assert.ok(platePortions(resumed.breakfast.active, true).grain > 0);
  assert.equal(beginJourney(resumed, candidate => {
    assert.equal(roundTrip(candidate).breakfast, undefined);
    return true;
  }, 'fresh'), true);
  assert.equal(resumed.breakfast, undefined);
  assert.equal(resumed.journey.id, 'fresh');
});

test('older and damaged version 1 saves keep valid educational receipts, settings and legitimate room items', () => {
  const old = funded(0);
  earnedLevels(old, 'journey');
  finish(old, 'pe');
  delete old.journey;
  delete old.room;
  old.language = 'zh-CN';
  old.audio.sound = false;
  assert.equal(starBalance(roundTrip(old)), 35);
  assert.deepEqual(roundTrip(old).room.owned, {});
  old.room = { owned: { rug: 10, 'colour-clip': 5, mystery: 5, sunflower: -2 },
    equipment: { accessory: 'colour-clip', hat: 'hero-cap', outfit: 'rug' },
    placed: { rug: [.51, .9], sunflower: [.78, .34], poster: [.5, .9] }, pet: 'kitten', visited: true };
  const saved = JSON.stringify(old).replace('"rug":10', '"rug":10,"rug":10');
  const state = restore(saved);
  assert.deepEqual(state.room.owned, { rug: 10, 'colour-clip': 5 });
  assert.deepEqual(state.room.equipment, { accessory: 'colour-clip' });
  assert.deepEqual(state.room.placed, { rug: [.51, .9] });
  assert.deepEqual(state.room.pets, {});
  assert.equal(starBalance(state), 20);
  assert.equal(state.journey.id, 'journey');
  assert.equal(state.language, 'zh-CN');
  assert.equal(state.audio.sound, false);
  assert.equal(state.pe.last.bonus, 10);
});
