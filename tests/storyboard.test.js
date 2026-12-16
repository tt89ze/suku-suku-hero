import { test } from 'node:test';
import assert from 'node:assert/strict';
import { heroSvg } from '../src/characters/avatar.js';
import { heroHandSvg } from '../src/characters/hero-hand.js';
import { creatorChoices, defaultClothes, defaultHero, heroTypes, selectHeroType } from '../src/characters/options.js';
import { settingsPanel } from '../src/components/settings-panel.js';
import { messages } from '../src/localization/index.js';
import { creatorCategories, creatorPanel } from '../src/scenes/creator.js';
import { restore } from '../src/systems/save.js';

test('both hero cards show distinct artwork and each type can use every choice', () => {
  const text = messages.en;
  const pick = creatorPanel(text, 'skin', heroTypes.girl, true);
  assert.match(pick, /data-hero-type="girl" aria-pressed="true"/);
  assert.match(pick, /data-hero-type="boy" aria-pressed="false"/);
  assert.notEqual(heroSvg(heroTypes.boy), heroSvg(heroTypes.girl));
  for (const hero of Object.values(heroTypes)) {
    for (const [category, fields] of Object.entries(creatorCategories)) {
      const pane = creatorPanel(text, category, hero, false);
      for (const field of fields) {
        assert.equal([...pane.matchAll(new RegExp(`data-option-category="${field}"`, 'g'))].length,
          creatorChoices[field].length);
      }
    }
  }
});

test('changing type preserves owned clothing and existing appearance choices when editing', () => {
  const hero = { ...heroTypes.boy, skin: 4, color: 5, equipment: { outfit: 'sporty' } };
  const changed = selectHeroType(hero, 'girl', true);
  assert.deepEqual(changed, { ...hero, type: 'girl' });
  assert.notEqual(heroHandSvg(changed), heroHandSvg(hero));
  assert.notEqual(heroSvg(changed), heroSvg(hero));
  assert.equal(selectHeroType(changed, 'boy', true).type, 'boy');
});

test('version 1 saves restore both hero types and retain every legacy field', () => {
  for (const type of ['boy', 'girl', 'invalid', undefined]) {
    const recent = restore(JSON.stringify({ version: 1, created: true, hero: { ...defaultHero, type } }));
    const fields = { ...defaultHero, ...defaultClothes, shirt: 0, shirtColor: 0, extra: 0 };
    assert.deepEqual(recent.hero, type === 'boy' || type === 'girl' ? { ...fields, type } : fields);
  }
});

test('Settings provides length-independent bilingual controls and keeps manual replay available', () => {
  for (const locale of ['en', 'zh-CN']) {
    const text = messages[locale];
    const panel = settingsPanel(text, { music: true, sound: false, narration: false, volume: .5 }, locale);
    assert.match(panel, new RegExp(`value="${locale}" lang="${locale}" selected`));
    assert.doesNotMatch(panel, /data-action="narration"/);
    assert.match(panel, /data-action="music"[^>]+aria-pressed="true"/);
    assert.match(panel, /data-action="sound"[^>]+aria-pressed="false"/);
    assert.match(panel, /data-action="replay"/);
    assert.ok(panel.includes(text.refine.replay));
  }
});
