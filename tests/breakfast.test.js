import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { foodGroups, foods } from '../src/data/breakfast-foods.js';
import { heroSvg } from '../src/characters/avatar.js';
import { defaultHero, heroTypes, selectHeroType } from '../src/characters/options.js';
import { messages } from '../src/localization/index.js';
import { installBreakfast } from '../src/scenes/breakfast.js';
import { breakfastPanel, resultsPanel } from '../src/scenes/breakfast-view.js';
import { createSceneNavigator, SCENE } from '../src/scenes/navigation.js';
import { breakfastRules } from '../src/data/breakfast-rules.js';
import { eat, finishBreakfast, hasRecoveryBite, mealEnergy, mealStats, newMeal, pick, platePortions, rateBreakfast } from '../src/systems/breakfast.js';
import { restore } from '../src/systems/save.js';

test('the six categories each offer ten illustrated, bilingual choices with sound', () => {
  assert.equal(foods.length, 60);
  assert.equal(new Set(foods.map(item => item.id)).size, foods.length);
  for (const group of foodGroups) {
    assert.equal(foods.filter(item => item.group === group).length, 10, group);
  }
  for (const item of foods) {
    assert.ok(item.illustration && item.sound && item.name.en && item.name['zh-CN']);
    assert.ok(existsSync(new URL(`../src/art/breakfast/${item.illustration}.svg`, import.meta.url)), item.id);
    assert.equal(item.portion === 0, item.group === 'drink');
  }
});

test('the breakfast table presents only the selected category through each reminder state', () => {
  const assets = { get: () => undefined };
  for (const text of Object.values(messages)) {
    for (const count of [0, 3, 6, 9]) {
      const meal = pick({ ...newMeal('meal'), bites: Array(count).fill('rice') }, 'cucumber');
      for (const group of foodGroups) {
        const html = breakfastPanel(text, meal, { group, phase: 'idle' }, defaultHero, assets);
        assert.deepEqual([...html.matchAll(/data-food-id="([^"]+)"/g)].map(match => match[1]),
          foods.filter(item => item.group === group).map(item => item.id));
        if (group === 'vegetable') assert.match(html, /data-food-id="cucumber" aria-pressed="true"/);
        assert.match(html, /data-meal-action="eat" aria-disabled="false"/);
        assert.match(html, /data-meal-action="full"/);
      }
    }
  }
});

test('Others contains Cupcake and Fries', () => {
  const panel = breakfastPanel(messages.en, newMeal('meal'), { group: 'sometimes', phase: 'idle' },
    defaultHero, { get: () => undefined });
  assert.match(panel, /aria-pressed="true">Others<\/button>/);
  const ids = [...panel.matchAll(/data-food-id="([^"]+)"/g)].map(match => match[1]);
  assert.equal(ids.length, 10);
  assert.ok(ids.includes('sweet') && ids.includes('fried'));
  assert.match(panel, />Cupcake<\/span>/);
  assert.match(panel, />Fries<\/span>/);
});

test('S5–S7 render the saved full-body hero and reward equipment beside the same gameplay controls', () => {
  const assets = { get: () => undefined };
  const savedHero = { ...heroTypes.boy, skin: 4, hair: 5, hairColor: 2, shirt: 2, shirtColor: 4,
    pants: 3, pantsColor: 5, shoes: 3, shoesColor: 2, extra: 3 };
  for (const type of ['boy', 'girl']) {
    const { hero } = restore(JSON.stringify({ version: 1, created: true,
      hero: selectHeroType(savedHero, type, true),
      room: { owned: { sporty: 20, 'berry-beanie': 15 },
        equipment: { outfit: 'sporty', hat: 'berry-beanie' } } }));
    const fullBody = heroSvg(hero);
    assert.match(fullBody, /viewBox="0 12 200 289"/);
    assert.match(fullBody, /data-hero-layer="pants"/);
    assert.match(fullBody, /data-hero-layer="shoes"/);
    assert.match(fullBody, /#b96887|#9066af/);
    for (const text of Object.values(messages)) {
      for (const [count, notice, mood] of [[0, null, ''], [3, 'mum', ''], [6, 'dad', ''],
        [9, 'low', 'sleepy'], [10, 'recovery', 'recovering']]) {
        const meal = { ...newMeal('saved-hero'),
          bites: count === 10 ? [...Array(9).fill('rice'), 'greens'] : Array(count).fill('rice') };
        const view = breakfastPanel(text, meal, { group: 'vegetable', phase: 'idle', notice }, hero, assets);
        const figure = view.match(/<figure class="meal-hero[^"]*">[\s\S]*?<\/figure>/)[0];
        assert.ok(figure.includes(fullBody));
        assert.ok(figure.includes(`<figcaption>${text.breakfast.yourCharacter}</figcaption>`));
        if (mood) assert.ok(figure.includes(mood));
        assert.match(view, /data-caption-slot/);
        assert.match(view, /class="meal-play"[\s\S]*data-meal-action="eat"[\s\S]*data-meal-action="full"/);
      }
    }
  }
});

test('Finish breakfast cues full energy until a finish is requested', () => {
  const render = (bites, finishAfter = false) => breakfastPanel(
    messages.en, { ...newMeal('meal'), bites }, { group: 'grain', phase: 'idle', finishAfter },
    defaultHero, { get: () => undefined });
  const full = ['bread', 'egg', 'cucumber', 'banana'];
  assert.match(render([]), /<meter[^>]+value="0"><\/meter>\s*<strong>0<\/strong>/);
  assert.doesNotMatch(render([]), /data-action-cue/);
  assert.doesNotMatch(render(['rice']), /data-action-cue/);
  assert.match(render(full), /data-meal-action="full" data-action-cue/);
  assert.doesNotMatch(render([...full, 'rice']), /data-action-cue/);
  assert.doesNotMatch(render(full, true), /data-action-cue/);
  assert.match(render(['rice']), /Finish breakfast/);
});

test('breakfast results keep the plate comparison, review and school controls together', () => {
  const html = resultsPanel(messages.en, { rating: 2, reward: 20, bites: ['rice', 'rice', 'banana'] },
    20, { review: true }, { get: () => undefined }, defaultHero);
  assert.match(html, /class="result-comparison"/);
  for (const text of Object.values(messages)) {
    const result = resultsPanel(text, { rating: 2, reward: 20, bites: ['rice'] },
      20, {}, { get: () => undefined }, defaultHero);
    const chart = result.match(/<svg class="result-plate-chart"[\s\S]*?<\/svg>/)[0];
    assert.ok(chart.includes(`<text x="113" y="53">${text.breakfast.referenceGrain}</text>`));
    assert.ok(chart.includes(`<text x="113" y="114">${text.breakfast.referenceProtein}</text>`));
    const [produceTop, produceBottom] = text.breakfast.referenceProduceLines;
    assert.ok(chart.includes(`<text x="44" y="77"><tspan x="44">${produceTop}</tspan><tspan x="44" dy="14">${produceBottom}</tspan></text>`));
  }
  assert.match(html, /Rice × 2/);
  assert.match(html, /data-action="meal-review"/);
  assert.match(html, /class="primary cue-button" data-action="meal-school" data-action-cue/);
});

test('pending portions appear in the live plate but only consumed food reaches results', () => {
  const started = pick(newMeal('a'), 'bread');
  assert.equal(platePortions(started, true).grain, 2);
  assert.equal(platePortions(started).grain, 0);
  const changed = pick(started, 'rice');
  assert.equal(platePortions(changed, true).grain, 3);
  assert.equal(changed.bites.length, 0);
  const { meal } = eat(changed);
  assert.equal(platePortions(meal).grain, 3);
  assert.equal(eat(meal).meal, meal);
  assert.equal(pick(meal, 'constructor'), meal);
});

test('all drinks preview a bite and energy on selection and count once when sipped', () => {
  const started = newMeal('a');
  const values = { water: 5, soda: 0, milk: 5, 'soy-milk': 5, 'orange-juice': 3, 'apple-juice': 3,
    'coconut-water': 3, 'barley-water': 3, 'chocolate-milk': 2, 'lemon-water': 3 };
  for (const { id, gameEnergy } of foods.filter(item => item.group === 'drink')) {
    assert.equal(gameEnergy, values[id], id);
    const pending = pick(started, id);
    assert.equal(pending.pending, id);
    assert.equal(mealEnergy(pending), 0);
    assert.equal(mealEnergy(pending, true), values[id]);
    assert.equal(platePortions(pending, true).drink, 1);
    const html = breakfastPanel(messages.en, pending, { group: 'drink', phase: 'idle' }, defaultHero,
      { get: asset => ({ src: `/${asset}.svg` }) });
    assert.ok(html.includes(`<span class="food-on-plate"><img src="/${id}.svg"`));
    assert.match(html, /aria-label="Tap plate to sip/);
    assert.match(html, new RegExp(`<meter[^>]+value="${values[id]}">`));
    assert.match(html, /Bites <strong>1\/10<\/strong>/);
    assert.match(html, /<li class="sometimes">[\s\S]*?<\/li>\s*<li class="drink"><span>Drinks<\/span>\s*<b>1<\/b>/);
    const { meal, event } = eat(pending);
    assert.equal(event, null);
    assert.equal(meal.pending, null);
    assert.deepEqual(meal.bites, [id]);
    assert.equal(platePortions(meal, true).drink, 1);
    assert.equal(mealEnergy(meal), values[id]);
    assert.equal(eat(meal).meal, meal);
    assert.equal(mealEnergy(eat(pick(meal, 'water')).meal), values[id] + 5);
    assert.equal(mealEnergy(pick(pending, 'soda'), true), 0);
  }
});

test('pending and consumed drinks survive save, and the energy bonus carries into the receipt', () => {
  const active = pick({ ...newMeal('meal'), bites: ['rice'] }, 'water');
  const reload = breakfast => restore(JSON.stringify({ version: 1, created: true, breakfast })).breakfast;
  const restored = reload({ active, last: null, earnedStars: 0 });
  assert.equal(restored.active.pending, 'water');
  const { meal } = eat(restored.active);
  const completed = finishBreakfast({ ...restored, active: meal }, 'meal');
  assert.deepEqual(reload(completed).last.bites, ['rice', 'water']);
  assert.equal(mealEnergy(reload(completed).last), mealEnergy(active) + 5);
  const legacy = { last: { id: 'meal', bites: ['rice', 'soda'], rating: 1, reward: 10 }, earnedStars: 10 };
  assert.deepEqual(reload(legacy).last, legacy.last);
  assert.equal(mealEnergy(reload(legacy).last), 30);
  const current = finishBreakfast({ ...restored, active: { ...meal, bites: ['rice', 'soda'] } }, 'meal');
  assert.equal(mealEnergy(reload(current).last), 25);
  assert.equal(mealEnergy({ bites: ['bread', 'egg', 'cucumber', 'banana'], drink: 'water' }), 100);
  assert.ok(mealEnergy({ bites: ['rice', 'egg', 'greens', 'banana'], drink: 'water' }) < 100);
});

test('3, 6, and 9 bites trigger once apiece, and each produce bite resets the sequence', () => {
  let meal = newMeal('a');
  const events = [];
  for (let index = 0; index < 9; index++) {
    const result = eat(pick(meal, index === 1 ? 'fried' : 'rice'));
    meal = result.meal;
    events.push(result.event);
  }
  assert.deepEqual(events, [null, null, 'mum', null, null, 'dad', null, null, 'low']);
  assert.equal(mealEnergy(meal), 25);
  for (const id of ['greens', 'banana']) {
    const recovery = eat(pick(meal, id));
    assert.equal(recovery.event, 'recovery');
    assert.ok(mealEnergy(recovery.meal) > mealEnergy(meal));
    assert.equal(mealStats(recovery.meal.bites).streak, 0);
    assert.equal(eat(pick(recovery.meal, 'rice'), { ...breakfastRules, maxBites: 12 }).event, null);
  }
  assert.equal(eat(pick({ ...meal, bites: ['rice', 'rice', 'greens', 'rice', 'rice'] }, 'rice')).event, 'mum');
});

test('game energy counts eaten portions against the Healthy Plate quarters and half', () => {
  const energy = (...bites) => mealEnergy({ bites });
  assert.equal(energy(), 0);
  assert.equal(energy('bread'), 25);
  assert.equal(energy('egg'), 25);
  assert.equal(energy('cucumber', 'banana'), 50);
  assert.equal(energy('bread', 'egg', 'cucumber'), 75);
  assert.equal(energy('bread', 'egg', 'cucumber', 'banana'), 100);
  assert.equal(energy('rice', 'fish', 'greens', 'watermelon'), 100);
  assert.equal(energy('bread', 'egg', 'cucumber', 'banana', 'rice'), 80);
  assert.equal(energy('bread', 'egg', 'cucumber', 'banana', 'fried'), 80);
  assert.equal(energy('sweet', 'soda'), 0);
  assert.equal(energy('bread', 'egg', 'greens', ...Array(7).fill('water')), 99);
  assert.equal(mealEnergy(pick(newMeal('meal'), 'banana')), 0);
});

test('the bite limit is enforced', () => {
  const full = pick({ ...newMeal('full'), bites: Array(10).fill('rice') }, 'cucumber');
  assert.equal(eat(full).meal, full);
  const drink = pick({ ...newMeal('almost-full'), bites: Array(9).fill('rice') }, 'water');
  const last = eat(drink);
  assert.equal(last.meal.bites.length, 10);
  assert.equal(last.event, null);
  assert.deepEqual(rateBreakfast(last.meal.bites), rateBreakfast(drink.bites));
  assert.equal(eat(pick(last.meal, 'water')).meal.bites.length, 10);
});

test('rating uses main food portions and keeps sometimes foods separate', () => {
  assert.equal(rateBreakfast([]).reward, 10);
  assert.equal(rateBreakfast(['rice', 'fish']).rating, 1);
  assert.deepEqual(rateBreakfast(['rice', 'fish', 'banana']), { rating: 2, reward: 20, produceShare: .25 });
  const high = rateBreakfast(['bread', 'tofu', 'greens', 'sweet']);
  assert.equal(high.rating, 3);
  assert.equal(high.reward, 30);
  assert.equal(high.produceShare, 3 / 7);
  assert.equal(platePortions({ bites: ['bread', 'tofu', 'greens', 'sweet'] }).sometimes, 2);
  assert.equal(rateBreakfast(['rice', 'greens']).rating, 2);
  assert.equal(rateBreakfast(['rice', 'fish'], { ...breakfastRules, threeStarShare: 0 }).rating, 1);
});

test('version one saves restore active meals and reward each finished session only once', () => {
  const active = { active: pick({ ...newMeal('meal-1'), bites: ['bread', 'tofu', 'greens'] }, 'banana'), last: null, earnedStars: 0 };
  const raw = breakfast => JSON.stringify({ version: 1, created: true, breakfast });
  const restored = restore(raw(active)).breakfast;
  assert.deepEqual(restored, active);
  const completed = finishBreakfast(restored, 'meal-1');
  assert.deepEqual(completed, { active: null,
    last: { id: 'meal-1', bites: ['bread', 'tofu', 'greens'], rating: 3, reward: 30, energy: 88 }, earnedStars: 30 });
  const afterReload = restore(raw(completed)).breakfast;
  assert.deepEqual(afterReload, completed);
  assert.equal(mealEnergy(afterReload.last), 88);
  assert.equal(finishBreakfast(afterReload, 'meal-1'), afterReload);
  const old = { ...completed, active: active.active };
  assert.equal(restore(raw(old)).breakfast.active, null);
  const later = { ...completed, active: newMeal('meal-2') };
  assert.equal(finishBreakfast(later, 'meal-1'), later);
  assert.equal(finishBreakfast(later, 'meal-2').earnedStars, 40);
});

test('a ninth consecutive food bite at the cap allows exactly one produce bite and restores v1 saves', () => {
  const original = newMeal('recovery');
  const capped = { ...original, bites: ['soda', ...Array(9).fill('rice')] };
  const reload = active => restore(JSON.stringify({ version: 1, created: true, breakfast: { active } })).breakfast;
  assert.equal(hasRecoveryBite(capped), true);
  assert.equal(hasRecoveryBite({ ...capped, bites: capped.bites.slice(1) }), false);
  assert.equal(hasRecoveryBite({ ...capped, bites: [...capped.bites.slice(1), 'soda'] }), false);
  for (const id of ['water', 'rice']) {
    assert.equal(pick(capped, id), capped);
    assert.equal(eat({ ...capped, pending: id }).meal.bites.length, 10);
  }
  for (const id of ['greens', 'banana']) {
    const pending = reload(pick(capped, id)).active;
    assert.equal(pending.pending, id);
    assert.equal(mealStats(pending.bites).streak, 9);
    const { meal, event } = eat(pending);
    assert.equal(event, 'recovery');
    assert.equal(meal.bites.length, 11);
    assert.equal(mealStats(meal.bites).streak, 0);
    const restored = reload(meal);
    assert.deepEqual(restored.active.bites, meal.bites);
    assert.equal(hasRecoveryBite(restored.active), false);
    assert.equal(pick(restored.active, id), restored.active);
    const mealId = restored.active.id;
    const finished = finishBreakfast(restored, mealId);
    assert.deepEqual(finished.last.bites, meal.bites);
    const receipt = restore(JSON.stringify({ version: 1, created: true, breakfast: finished })).breakfast;
    assert.deepEqual(receipt, finished);
    assert.equal(finishBreakfast(receipt, mealId), receipt);
  }
  for (const text of Object.values(messages)) {
    const html = breakfastPanel(text, capped, { group: 'drink', phase: 'idle' }, defaultHero, { get() {} });
    assert.ok(html.includes(text.breakfast.optionalBite));
    assert.equal([...html.matchAll(/data-food-id="[^"]+" aria-pressed="false" disabled/g)].length, 10);
    assert.match(html, /data-meal-action="full"/);
  }
});

test('the scene prioritises S7 at ten bites and allows voluntary finish or one recovery', t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  globalThis.matchMedia = () => ({ matches: true });
  t.after(() => { delete globalThis.matchMedia; });
  const start = (bites = []) => {
    const state = { hero: defaultHero, journey: { id: 'meal' }, breakfast: { active: { ...newMeal('meal'), bites }, earnedStars: 0 } };
    const stage = new EventTarget();
    const spoken = [];
    stage.querySelector = () => null;
    const navigation = createSceneNavigator({ render() {}, beforeLeave() {}, afterEnter() {} });
    const resume = installBreakfast({ navigation, state, stage, persist() {}, assets: { get() {} }, audio: { effect() {} },
      speak() { spoken.push(navigation.current.scene.instruction(messages.en, navigation.current.data)); } });
    const click = dataset => {
      const event = new Event('click');
      Object.defineProperty(event, 'target', { value: { closest: () => ({
        dataset, getBoundingClientRect() {}, removeAttribute() {},
      }) } });
      stage.dispatchEvent(event);
      t.mock.timers.tick(80);
    };
    const bite = foodId => { click({ foodId }); click({ mealAction: 'eat' }); };
    resume();
    return { state, navigation, spoken, click, bite };
  };
  const rice = Array(8).fill('rice');
  for (const id of ['greens', 'banana', null]) {
    const { state, navigation, spoken, click, bite } = start(['water', ...rice]);
    bite('rice');
    assert.equal(navigation.current.id, SCENE.BREAKFAST_RECOVERY);
    assert.equal(state.breakfast.active.bites.length, 10);
    assert.equal(state.breakfast.earnedStars, 0);
    if (id) {
      bite(id);
      assert.equal(navigation.current.id, SCENE.BREAKFAST_RECOVERY);
      assert.ok(spoken.at(-1).startsWith(messages.en.breakfast.recovery));
      t.mock.timers.tick(5000);
    } else click({ mealAction: 'full' });
    assert.equal(navigation.current.id, SCENE.BREAKFAST_RESULTS);
    assert.equal(state.breakfast.last.bites.length, id ? 11 : 10);
  }
  const ordinary = start([...rice, 'greens']);
  ordinary.bite('banana');
  assert.equal(ordinary.navigation.current.id, SCENE.BREAKFAST_RESULTS);
  assert.equal(ordinary.state.breakfast.last.bites.length, 10);
  const normalLow = start(rice);
  normalLow.bite('rice');
  assert.equal(normalLow.navigation.current.id, SCENE.BREAKFAST_RECOVERY);
  normalLow.bite('banana');
  t.mock.timers.tick(5000);
  assert.equal(normalLow.state.breakfast.last.bites.length, 10);
});
