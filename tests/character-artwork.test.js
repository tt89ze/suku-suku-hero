import { test } from 'node:test';
import assert from 'node:assert/strict';
import { heroSvg } from '../src/characters/avatar.js';
import { heroHandSvg } from '../src/characters/hero-hand.js';
import { clothingArtwork } from '../src/characters/clothing-artwork.js';
import { creatorChoices, defaultClothes, defaultHero, heroTypes, selectHeroType } from '../src/characters/options.js';
import { headwear, outfits, rewardHeadwear, rewardOutfit } from '../src/characters/reward-wearables.js';
import { creatorCategories, creatorPanel } from '../src/scenes/creator.js';
import { messages } from '../src/localization/index.js';
import { starBalance } from '../src/systems/pe.js';
import { restore } from '../src/systems/save.js';
import { typeArtwork } from '../src/characters/type-artwork.js';

function layer(svg, name, includeGroup = false) {
  return svg.match(new RegExp(`<g data-hero-layer="${name}"[^>]*>(.*?)</g>`, 's'))[includeGroup ? 0 : 1];
}

test('Girl saves keep their lower-body and hairstyle indices while loading the refined artwork', () => {
  for (const [pants, label] of ['Casual shorts', 'Track shorts', 'Short dress', 'Long dress'].entries()) {
    for (const hair of [0, 1]) {
      const hero = { ...heroTypes.girl, pants, hair, pantsColor: 5, shoes: 3, shirt: 2 };
      const state = restore(JSON.stringify({ version: 1, created: true, hero }));
      assert.deepEqual(state.hero, hero);
      const svg = heroSvg(state.hero);
      assert.equal(layer(svg, 'hair-front'), typeArtwork.girl.hair[hair].front);
      assert.equal(layer(svg, 'pants'), clothingArtwork.girl.pants[pants]);
      assert.match(layer(svg, 'pants', true), new RegExp(creatorChoices.pantsColor[5]));
      assert.equal(layer(svg, 'shoes'), clothingArtwork.girl.shoes[3]);
      assert.equal(layer(svg, 'outfit'), clothingArtwork.girl.shirts[2].body);
      assert.match(creatorPanel(messages.en, 'pants', state.hero, false),
        new RegExp(`data-option="${pants}" data-option-category="pants" aria-pressed="true">${label}`));
    }
  }
  assert.deepEqual(messages['zh-CN'].options.girlPants, ['休闲短裤', '运动短裤', '短款连衣裙', '长款连衣裙']);
  assert.match(creatorPanel(messages.en, 'pants', heroTypes.girl, false), /Bottoms & Colour/);
  assert.match(creatorPanel(messages.en, 'pants', heroTypes.boy, false), /Pants & Pants Colour/);
  assert.match(creatorPanel(messages.en, 'pants', heroTypes.boy, false), /Long trousers/);
  assert.doesNotMatch(creatorPanel(messages.en, 'pants', heroTypes.boy, false), /Short dress|Long dress/);
});

test('matching indices select distinct hair, shirts, pants, shoes and accessories per type', () => {
  for (const [category, layerName] of [['hair', 'hair-front'], ['shirt', 'outfit'], ['pants', 'pants'], ['shoes', 'shoes'], ['extra', 'accessory']]) {
    const [boy, girl] = ['boy', 'girl'].map(type => creatorChoices[category].map((_, index) => {
      const svg = heroSvg({ ...heroTypes.boy, type, [category]: index });
      if (category === 'extra' && type === 'boy' && index === 3) return layer(svg, 'watch');
      return layer(svg, layerName) + (category === 'extra' ? layer(svg, 'extra-body') : '');
    }));
    assert.equal(new Set(boy).size, creatorChoices[category].length);
    assert.equal(new Set(girl).size, creatorChoices[category].length);
    for (let index = 0; index < boy.length; index++) {
      if (category === 'extra' && index === 0) {
        assert.equal(boy[index], '');
        assert.equal(girl[index], '');
      } else {
        assert.notEqual(boy[index], girl[index]);
        assert.ok(boy[index] && girl[index]);
      }
    }
  }
});

test('saved Boy hairstyle and extra indices render the revised catalogue with the watch on the waving wrist', () => {
  const progress = { id: 'keep-this-journey', previousStars: 45, completedCount: 1 };
  for (const [hair, label] of [[2, 'Spiky crop'], [4, 'Textured taper'], [5, 'Classic comb']]) {
    const restored = restore(JSON.stringify({ version: 1, created: true, hero: { ...heroTypes.boy, hair, extra: 3 }, journey: progress }));
    assert.equal(restored.hero.hair, hair);
    assert.equal(restored.hero.extra, 3);
    assert.equal(restored.journey.id, progress.id);
    assert.equal(starBalance(restored), 45);
    const svg = heroSvg(restored.hero);
    assert.match(svg, /<g class="hero-wave"><path[^>]+\/><g data-hero-layer="watch"/);
    assert.equal(layer(svg, 'accessory'), '');
    assert.match(creatorPanel(messages.en, 'hair', restored.hero, false), new RegExp(`data-option="${hair}" data-option-category="hair" aria-pressed="true">${label}`));
    assert.doesNotMatch(heroSvg({ ...restored.hero, type: 'girl' }), /data-hero-layer="watch"/);
    assert.deepEqual(restore(JSON.stringify(restored)), restored);
  }
  assert.deepEqual(messages.en.options.extra.boy, ['None', 'Explorer glasses', 'Neckerchief', 'Watch']);
  assert.equal(messages['zh-CN'].options.extra.boy.at(-1), '手表');
});

test('both types offer all 55 choices in English and Chinese and render every palette colour', () => {
  const counts = { skin: 5, hair: 6, hairColor: 4, shirt: 4, shirtColor: 6, pants: 4, pantsColor: 6,
    shoes: 4, shoesColor: 6, extra: 4, name: 6 };
  for (const hero of Object.values(heroTypes)) {
    for (const [category, fields] of Object.entries(creatorCategories)) {
      for (const text of Object.values(messages)) {
        const panel = creatorPanel(text, category, hero, false);
        for (const field of [...fields, 'name']) {
          assert.equal([...panel.matchAll(new RegExp(`data-option-category="${field}"`, 'g'))].length, counts[field]);
        }
      }
    }
    for (const [category, artwork] of [['skin', 'hair'], ['hairColor', 'hair'], ['shirtColor', 'shirt'], ['pantsColor', 'pants'], ['shoesColor', 'shoes']]) {
      for (const [index, color] of creatorChoices[category].entries()) {
        for (const artIndex of creatorChoices[artwork].keys()) {
          const svg = heroSvg({ ...hero, [artwork]: artIndex, [category]: index });
          assert.ok(svg.includes(`fill="${color}"`));
        }
      }
    }
  }
});

test('v1 saves immediately render their saved indices and editing type preserves the rest of the profile', () => {
  const hero = { ...defaultHero, type: 'boy', name: 5, hair: 5, hairColor: 3, skin: 4, style: 2, color: 5, accessory: 3 };
  const state = restore(JSON.stringify({
    version: 1, created: true, language: 'zh-CN', audio: { music: false, sound: false, narration: true, volume: .27 },
    hero, room: { owned: { sporty: 15, rug: 10 }, equipment: { outfit: 'sporty' }, placed: { rug: [.44, .9] } },
    journey: { id: 'journey-one', previousStars: 80, completedCount: 2 },
    breakfast: { last: { id: 'journey-one', bites: ['rice'], rating: 1, reward: 10 }, earnedStars: 10 },
  }));
  const before = structuredClone(state);
  assert.deepEqual(state.hero, { ...hero, ...defaultClothes, shirt: 2, shirtColor: 5, equipment: { outfit: 'sporty' } });
  for (const type of ['girl', 'boy']) {
    state.hero = selectHeroType(state.hero, type, true);
    const reloaded = restore(JSON.stringify(state));
    assert.deepEqual(reloaded, { ...before, hero: { ...before.hero, type } });
    assert.equal(heroSvg(reloaded.hero), heroSvg({ ...before.hero, type }));
    assert.equal(reloaded.journey.id, 'journey-one');
    assert.equal(starBalance(reloaded), 65);
  }
  assert.notEqual(layer(heroSvg(state.hero), 'hair-front'), layer(heroSvg({ ...state.hero, type: 'girl' }), 'hair-front'));
});

test('character selection previews the editable outfits and extras even when rewards are equipped', () => {
  const hero = { ...heroTypes.boy, accessory: 1, equipment: { outfit: 'sporty', hat: 'hero-cap' } };
  const panel = creatorPanel(messages.en, 'skin', hero, true, {}, true);
  for (const type of ['boy', 'girl']) {
    assert.ok(panel.includes(heroSvg({ ...hero, type, equipment: undefined })));
  }
  assert.ok(!panel.includes(outfits.sporty.shirt));
  assert.ok(!panel.includes(headwear['hero-cap']));
});

test('both types retain all purchased wearable layers and the shared PE rope grip', () => {
  for (const [index, style] of creatorChoices.shirt.entries()) {
    const boy = { ...heroTypes.boy, shirt: index, skin: 3, shirtColor: 2 };
    const girl = { ...boy, type: 'girl' };
    const hand = hero => heroHandSvg(hero, { grip: true });
    const grip = svg => svg.slice(0, svg.lastIndexOf('<path', svg.indexOf('d="m49 101')));
    assert.notEqual(hand(boy), hand(girl), style);
    assert.ok(hand(boy).includes(creatorChoices.shirtColor[2]));
    assert.ok(hand(girl).includes(creatorChoices.shirtColor[2]));
    assert.equal(grip(hand(boy)), grip(hand(girl)), style);
  }
  for (const type of ['boy', 'girl']) {
    for (const outfit of Object.keys(outfits)) {
      const wearable = rewardOutfit(type, outfit);
      for (const [index, hat] of Object.keys(headwear).entries()) {
        const hero = { ...heroTypes[type], hair: index % 6, equipment: { outfit, hat } };
        const base = heroSvg(heroTypes[type]);
        assert.equal(layer(heroSvg(hero), 'pants'), layer(base, 'pants'));
        assert.equal(layer(heroSvg(hero), 'shoes'), layer(base, 'shoes'));
        assert.ok(layer(heroSvg(hero), 'outfit').includes(wearable.shirt));
        assert.ok(heroSvg(hero).includes(`<g data-hero-layer="accessory">${rewardHeadwear(type, hat)}</g>`));
        assert.ok(heroHandSvg(hero).includes(wearable.sleeve));
        assert.ok(heroHandSvg(hero, { grip: true }).includes(wearable.sleeve));
      }
    }
  }
});

test('shirt, pants and shoe styles and colours only change their own artwork layer', () => {
  for (const hero of Object.values(heroTypes)) {
    const parts = { shirt: 'outfit', pants: 'pants', shoes: 'shoes' };
    const svg = heroSvg(hero);
    assert.ok(svg.indexOf('data-hero-layer="pants"') < svg.indexOf('data-hero-layer="shoes"'));
    assert.ok(svg.indexOf('data-hero-layer="shoes"') < svg.indexOf('data-hero-layer="outfit"'));
    for (const part of Object.keys(parts)) {
      for (const key of [part, `${part}Color`]) {
        const next = heroSvg({ ...hero, [key]: (hero[key] + 1) % creatorChoices[key].length });
        for (const [other, artwork] of Object.entries(parts)) {
          assert.equal(layer(next, artwork, true) === layer(svg, artwork, true), part !== other);
        }
      }
    }
  }
});

test('all old outfit and colour indices map directly and all new fields round-trip', () => {
  for (const type of Object.keys(heroTypes)) {
    for (const style of creatorChoices.shirt.keys()) {
      for (const color of creatorChoices.shirtColor.keys()) {
        const saved = restore(JSON.stringify({ version: 1, created: true, hero: { ...defaultHero, type, style, color, accessory: 1 } }));
        assert.deepEqual(saved.hero, { ...defaultHero, type, style, color, accessory: 1, ...defaultClothes, shirt: style, shirtColor: color });
        assert.ok(layer(heroSvg(saved.hero), 'accessory'));
        Object.assign(saved.hero, { shirt: (style + 1) % 4, shirtColor: 5, pants: 3, pantsColor: 5, shoes: 3, shoesColor: 4, extra: 0 });
        assert.deepEqual(restore(JSON.stringify(saved)), saved);
        assert.equal(layer(heroSvg(saved.hero), 'accessory'), '');
      }
    }
  }
});

test('new profiles get visibly different defaults and distinct extras in both languages', () => {
  for (const field of ['hair', 'shirt', 'pants', 'shoes']) assert.notEqual(heroTypes.boy[field], heroTypes.girl[field]);
  for (const text of Object.values(messages)) {
    const boy = text.options.extra.boy;
    const girl = text.options.extra.girl;
    assert.equal(boy[0], girl[0]);
    assert.ok(boy.slice(1).every(label => !girl.includes(label)));
    const pick = creatorPanel(text, 'skin', heroTypes.boy, true);
    assert.ok(pick.includes(heroSvg(heroTypes.boy)));
    assert.ok(pick.includes(heroSvg(heroTypes.girl)));
  }
});
