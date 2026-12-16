import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderSceneCaption } from '../src/components/scene-caption.js';
import { messages } from '../src/localization/index.js';
import { createSceneNavigator, SCENE } from '../src/scenes/navigation.js';
import { peInstruction, pePanel } from '../src/scenes/pe-view.js';
import { createPeSession } from '../src/systems/pe.js';

test('caption rendering follows current narration, language, scene and caption placement', () => {
  let locale = messages.en;
  const subtitle = { textContent: '' };
  const container = () => ({ append(node) { node.parentElement = this; } });
  const slot = container();
  const art = container();
  const copy = { ...container(), querySelector: () => null };
  const state = { attempts: 1 };
  const navigation = createSceneNavigator({
    beforeLeave() {}, afterEnter() {},
    render({ scene, data }) { renderSceneCaption(subtitle, copy, art, scene, locale, data); },
  });
  navigation.register(SCENE.TITLE, { layout: 'title', instruction: text => text.welcome });
  const describe = (text, game) => game.attempts ? text.quiz.hintLead : text.quiz.guidance;
  navigation.register(SCENE.CLASSROOM, { layout: 'classroom', instruction: describe, caption: describe });
  navigation.register(SCENE.PE, { layout: 'pe', instruction: text => text.pe.welcome, inlineCaption: true });
  copy.querySelector = () => slot;
  navigation.go(SCENE.TITLE);
  assert.equal(subtitle.parentElement, slot);
  assert.equal(subtitle.textContent, locale.welcome);
  copy.querySelector = () => null;
  navigation.go(SCENE.CLASSROOM, { data: state });
  assert.equal(subtitle.parentElement, copy);
  assert.equal(subtitle.textContent, locale.quiz.hintLead);
  locale = messages['zh-CN'];
  navigation.refresh();
  assert.equal(navigation.current.data.attempts, 1);
  assert.equal(subtitle.textContent, describe(locale, state));
  navigation.go(SCENE.PE);
  assert.equal(subtitle.parentElement, art);
  assert.equal(subtitle.hidden, true);
  assert.equal(subtitle.textContent, '');
});

test('every PE narration state uses visible game text and prioritises the Jump button in both languages', () => {
  const state = { pe: { last: { jumps: 3, energy: 100, reward: 10 } } };
  const session = createPeSession('pe', 50);
  for (const text of Object.values(messages)) {
    for (const data of [{ mode: 'intro' }, { mode: 'practiceDone' }, { mode: 'result' },
      { mode: 'playing', session }, { mode: 'practice', session }, { mode: 'playing', session: { ...session, paused: true } }]) {
      const line = peInstruction(text, data, state.pe.last);
      const html = pePanel(text, data, state);
      if (data.mode === 'practiceDone') {
        assert.equal(line, text.pe.practiceDone + ' ' + text.pe.groundTip);
        assert.ok(html.includes(text.pe.practiceDone) && html.includes(text.pe.groundTip));
      } else assert.ok(html.includes(line), data.mode);
      if (data.mode !== 'result') assert.match(line, /Jump button|“跳！”按钮/);
      assert.doesNotMatch(line, /Space|空格/);
    }
  }
});

test('speech waits for activation, replaces queued speech on transition and replays the active-language line', async t => {
  const utterances = [];
  const originalEngine = globalThis.speechSynthesis;
  const originalUtterance = globalThis.SpeechSynthesisUtterance;
  t.after(() => {
    globalThis.speechSynthesis = originalEngine;
    globalThis.SpeechSynthesisUtterance = originalUtterance;
  });
  const engine = new EventTarget();
  engine.getVoices = () => [{ lang: 'en-US' }, { lang: 'zh-CN' }];
  engine.speak = line => utterances.push([line.lang, line.text]);
  engine.cancel = () => {};
  globalThis.speechSynthesis = engine;
  globalThis.SpeechSynthesisUtterance = class {
    constructor(text) { this.text = text; }
  };
  const { narrate, unlockNarration, stopNarration } = await import('../src/systems/narration.js');
  narrate(messages.en.welcome, 'en', true);
  assert.deepEqual(utterances, []);
  unlockNarration();
  narrate(messages.en.creatorChooseVoice, 'en', true);
  await Promise.resolve();
  assert.deepEqual(utterances, [['en-US', messages.en.creatorChooseVoice]]);
  stopNarration();
  const chinese = messages['zh-CN'].creatorChooseVoice;
  narrate(chinese, 'zh-CN', true);
  narrate(chinese, 'zh-CN', true);
  assert.deepEqual(utterances.slice(1), [['zh-CN', chinese], ['zh-CN', chinese]]);
});
