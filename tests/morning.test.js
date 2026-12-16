import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createAssetLoader } from '../src/systems/assets.js';
import { morningLayout } from '../src/scenes/morning-layout.js';
import { SCENE } from '../src/scenes/navigation.js';
import { heroHandSvg } from '../src/characters/hero-hand.js';
import { choices, defaultHero } from '../src/characters/options.js';
import { messages } from '../src/localization/index.js';

test('morning table and alarm hit areas fit representative panel sizes', () => {
  for (const [width, height] of [[337, 355], [470, 235], [681, 430], [750, 430], [760, 580]]) {
    for (const scene of [SCENE.WAKE_UP, SCENE.TABLE]) {
      const { target } = morningLayout(scene, width, height);
      const radius = Math.max(64, target.size + 12) / 2;
      assert.ok(target.x - radius >= 0 && target.x + radius <= width);
      assert.ok(target.y - radius >= 0 && target.y + radius <= height);
    }
  }
});

test('first-person hands retain saved skin, outfit color and a distinct sleeve for each style', () => {
  const looks = choices.style.map((_, style) => heroHandSvg({ ...defaultHero, style, skin: 4, color: 5 }));
  assert.equal(new Set(looks).size, choices.style.length);
  for (const look of looks) {
    assert.ok(look.includes(choices.skin[4]));
    assert.ok(look.includes(choices.color[5]));
  }
});

test('shared morning artwork loads once across scene groups', async () => {
  const mum = { id: 'mum', type: 'svg', url: '/mum.svg' };
  let reads = 0;
  const loader = createAssetLoader({ [SCENE.MUM_CALLS]: [mum], [SCENE.TABLE]: [mum] }, async () => {
    reads++;
    return 'image';
  });
  await loader.load(SCENE.MUM_CALLS);
  await loader.load(SCENE.TABLE);
  assert.equal(reads, 1);
  assert.equal(loader.get('mum'), 'image');
});

test('both languages contain narration and interactive labels for all morning scenes', () => {
  for (const text of Object.values(messages)) {
    for (const key of ['wakeVoice', 'mumVoice', 'tableVoice', 'stopAlarm', 'walkKitchen', 'tapTable', 'skipIntro']) {
      assert.ok(text[key]?.length > 3);
    }
  }
});
