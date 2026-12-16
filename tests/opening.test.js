import { test } from 'node:test';
import assert from 'node:assert/strict';
import { defaultClothes, defaultHero, choices } from '../src/characters/options.js';
import { heroSvg } from '../src/characters/avatar.js';
import { messages } from '../src/localization/index.js';
import { restore } from '../src/systems/save.js';

test('a saved hero and audio settings are restored', () => {
  const raw = { version: 1, language: 'zh-CN', created: true, audio: {
    music: false, sound: false, narration: false, volume: 0.25,
  }, hero: { ...defaultHero, hair: 5, name: 2 } };
  assert.deepEqual(restore(JSON.stringify(raw)), {
    ...raw, hero: { ...raw.hero, ...defaultClothes, shirt: 0, shirtColor: 0, extra: 0 },
    room: { owned: {}, equipment: {}, placed: {}, pets: {}, visited: false },
    journey: { id: null, morningScene: 'S2', previousStars: 0, completedCount: 0, lastCompletedId: null },
  });
});

test('broken or unsupported saves fall back to a fresh hero', () => {
  for (const raw of [null, 'broken', '{"version":999,"created":true}']) {
    assert.deepEqual(restore(raw).hero, defaultHero);
    assert.equal(restore(raw).created, false);
  }
});

test('invalid individual fields fall back without losing the other settings', () => {
  const state = restore('{"version":1,"hero":{"hair":99,"style":3},"audio":{"volume":5,"sound":false}}');
  assert.equal(state.hero.hair, defaultHero.hair);
  assert.equal(state.hero.style, 3);
  assert.equal(state.hero.shirt, 3);
  assert.equal(state.audio.volume, 1);
  assert.equal(state.audio.sound, false);
});

test('all character options render and have labels in both languages', () => {
  for (const [part, values] of Object.entries(choices)) {
    for (const translation of Object.values(messages)) {
      assert.equal(translation.options[part].length, values.length);
    }
    values.forEach((_, index) => {
      const svg = heroSvg({ ...defaultHero, [part]: index });
      assert.match(svg, /^<svg/);
      assert.doesNotMatch(svg, /undefined/);
    });
  }
});
