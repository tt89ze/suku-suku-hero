import { test } from 'node:test';
import assert from 'node:assert/strict';
import { peRules as rules } from '../src/data/pe-rules.js';
import { advancePe, createPeSession, finishPe, initialPeEnergy, jumpPe, pausePe, peFrame, peJourney, peReward, restorePe, starBalance } from '../src/systems/pe.js';
import { heroFeetSvg } from '../src/characters/hero-hand.js';
import { createQuiz, nextQuestion, submitAnswer } from '../src/systems/quiz.js';
import { quizById } from '../src/data/quiz-questions.js';
import { restore } from '../src/systems/save.js';
import { defaultHero } from '../src/characters/options.js';
import { heroSvg } from '../src/characters/avatar.js';
import { messages } from '../src/localization/index.js';
import { paintPe, peInstruction, peOverlay, pePanel } from '../src/scenes/pe-view.js';

function at(phase, energy = 20) {
  const session = createPeSession('round', energy);
  advancePe(session, rules.countdown + phase);
  return session;
}

function journey() {
  let quiz = createQuiz('meal', () => .999);
  for (const round of quiz.rounds) {
    quiz = nextQuestion(submitAnswer(quiz, quizById.get(round.id).correct));
  }
  return {
    version: 1, created: true, language: 'zh-CN', audio: { sound: false }, quiz,
    breakfast: { active: null, last: { id: 'meal', bites: ['bread', 'rice'], rating: 1, reward: 10 }, earnedStars: 10 },
    pe: { journey: 'meal', active: createPeSession('round', 80), last: null, earnedStars: 0, bonusAwarded: false },
  };
}

test('live PE artwork shows the saved hero between the rope turners with first-person hands', () => {
  const hero = { ...defaultHero, type: 'girl', skin: 3, shirtColor: 2 };
  const data = { mode: 'playing', hero, session: createPeSession('round', 50) };
  const field = peOverlay(data, { get: () => undefined });
  assert.equal([...field.matchAll(/class="pe-turner"/g)].length, 2);
  assert.ok(field.includes(`<div class="pe-hero">${heroFeetSvg(hero)}</div>`));
  assert.ok(!field.includes(heroSvg(hero)));
  assert.match(field, /pe-hand left[\s\S]*pe-hand right/);
  for (const text of Object.values(messages)) {
    const controls = pePanel(text, data, {});
    assert.match(controls, /data-action="pe-jump"/);
    assert.match(controls, /data-pe="score"/);
    assert.match(controls, /<meter[^>]*value="50"/);
    assert.equal(peInstruction(text, { mode: 'intro' }), text.pe.welcome);
    assert.equal(peInstruction(text, { mode: 'result' }, { energy: rules.energyMax }), text.pe.praiseFull);
    assert.equal(peInstruction(text, { mode: 'result' }, { energy: 50 }), text.pe.praise);
  }
});

test('the centre countdown displays 5 through 1 before restoring the regular cue', () => {
  const nodes = new Map();
  const stage = { querySelector(selector) {
    if (!nodes.has(selector)) nodes.set(selector, {
      hidden: selector === '[data-pe="countdown"]',
      classList: { toggle() {} }, style: { setProperty() {} }, getAttribute() {}, setAttribute() {},
    });
    return nodes.get(selector);
  } };
  const countdown = stage.querySelector('[data-pe="countdown"]');
  const cue = stage.querySelector('[data-pe="cue"]');
  for (const text of Object.values(messages)) {
    const session = createPeSession('countdown', 50);
    const panel = pePanel(text, { session, mode: 'playing' }, {});
    assert.ok(panel.includes(`${text.pe.ready}<strong data-pe="countdown-number"></strong>`));
    for (const second of [5, 4, 3, 2, 1]) {
      paintPe(stage, { session }, text.pe);
      assert.equal(stage.querySelector('[data-pe="countdown-number"]').textContent, String(second));
      assert.equal(countdown.hidden, false);
      assert.equal(cue.hidden, true);
      advancePe(session, 1000);
    }
    paintPe(stage, { session }, text.pe);
    assert.equal(countdown.hidden, true);
    assert.equal(cue.hidden, false);
    assert.equal(cue.textContent, text.pe.watch);
  }
});

test('ground timing accepts 600–1,200 ms inclusive and works after cycle wraparound', () => {
  for (const phase of [600, 900, 1200, 1800 + 600, 3600 + 1200]) {
    const s = at(phase);
    assert.equal(peFrame(s).available, true);
    assert.equal(jumpPe(s), 'success');
  }
  for (const phase of [0, 599.99, 1200.01, 1799, 1800]) {
    const s = at(phase);
    assert.equal(jumpPe(s), 'miss');
    assert.equal(s.jumps, 0);
    assert.equal(peFrame(s).phase, 0);
  }
});

test('score is independent of frame intervals and one input or cycle cannot score twice', () => {
  const one = at(900, 93);
  const other = createPeSession('other', 93);
  for (let i = 0; i < 12; i++) advancePe(other, (rules.countdown + 900) / 12);
  assert.equal(jumpPe(one), jumpPe(other));
  assert.equal(one.energy, 100);
  assert.equal(jumpPe(one), undefined);
  advancePe(one, 450);
  assert.equal(jumpPe(one), undefined);
  advancePe(one, rules.cycle - 450);
  assert.equal(jumpPe(one), 'success');
  assert.equal(one.jumps, 2);
});

test('countdown, pause, visibility suspension and finish preserve active time', () => {
  const s = createPeSession('session', 31);
  advancePe(s, 999);
  assert.equal(peFrame(s).countdown, 4001);
  assert.equal(jumpPe(s), undefined);
  pausePe(s);
  advancePe(s, 7000);
  assert.equal(peFrame(s).countdown, 4001);
  s.paused = false;
  advancePe(s, 4001);
  assert.equal(peFrame(s).remaining, 30_000);
  advancePe(s, 900);
  pausePe(s);
  advancePe(s, 5000);
  assert.equal(peFrame(s).phase, 900);
  assert.equal(jumpPe(s), undefined);
  s.paused = false;
  assert.equal(jumpPe(s), 'success');
  advancePe(s, 29_100);
  assert.equal(peFrame(s).finished, true);
  assert.equal(jumpPe(s), undefined);
});

test('a saved three-second round resumes at its original rope phase', () => {
  const { countdown, ...active } = createPeSession('legacy', 70);
  const saved = restorePe({ journey: 'meal', active: { ...active, elapsed: 3900, lastCycle: 0 } }, 'meal');
  assert.equal(peFrame(saved.active).phase, 900);
  assert.equal(peFrame(saved.active).remaining, rules.duration - 900);
});

test('practice has three opportunities, leaves energy alone, and cannot earn rewards', () => {
  const state = journey();
  const practice = createPeSession('practice', 80, true);
  advancePe(practice, 200);
  assert.equal(jumpPe(practice), 'miss');
  advancePe(practice, 700);
  assert.equal(jumpPe(practice), undefined);
  advancePe(practice, 1800);
  assert.equal(jumpPe(practice), 'success');
  advancePe(practice, 1800);
  assert.equal(jumpPe(practice), 'success');
  advancePe(practice, 900);
  assert.equal(peFrame(practice).finished, true);
  assert.equal(practice.energy, 80);
  assert.equal(state.pe.active.jumps, 0);
  state.pe.active = practice;
  assert.equal(finishPe(state, 'practice'), undefined);
});

test('breakfast energy carries forward; misses preserve energy and successes add 10', () => {
  const state = journey();
  assert.equal(initialPeEnergy(state.breakfast.last), 25);
  assert.equal(initialPeEnergy(), rules.fallbackEnergy);
  const s = at(100, 80);
  assert.equal(jumpPe(s), 'miss');
  assert.equal(s.energy, 80);
  advancePe(s, 900);
  assert.equal(jumpPe(s), 'success');
  assert.equal(s.energy, 90);
  assert.deepEqual(state.breakfast.last.bites, ['bread', 'rice']);
});

test('PE awards 5–20 stars, then the journey bonus exactly once across replay and reload', () => {
  assert.deepEqual([0, 2, 3, 5, 6, 9, 10, 17].map(peReward), [5, 5, 10, 10, 15, 15, 20, 20]);
  const state = journey();
  assert.equal(starBalance(state), 60);
  assert.equal(finishPe(state, 'round'), undefined);
  advancePe(state.pe.active, rules.duration + rules.countdown);
  assert.equal(finishPe(state, 'round').bonus, 10);
  assert.equal(starBalance(state), 75);
  assert.equal(finishPe(state, 'round'), undefined);
  const restored = restore(JSON.stringify(state));
  assert.equal(starBalance(restored), 75);
  assert.equal(restored.pe.last.reward, 5);
  restored.pe.active = createPeSession('replay', 80);
  advancePe(restored.pe.active, rules.duration + rules.countdown);
  assert.equal(finishPe(restored, 'replay').bonus, 0);
  assert.equal(starBalance(restored), 80);
  assert.equal(restore(JSON.stringify(restored)).pe.bonusAwarded, true);
  const partial = journey();
  partial.quiz.index = 4;
  advancePe(partial.pe.active, rules.duration + rules.countdown);
  assert.equal(peJourney(partial), undefined);
  assert.equal(finishPe(partial, 'round').bonus, 0);
});

test('restore keeps score, remaining active time and energy, pauses, and rejects corrupt data', () => {
  const state = journey();
  state.pe.active = at(900, 80);
  jumpPe(state.pe.active);
  const saved = restore(JSON.stringify(state));
  assert.equal(saved.pe.active.paused, true);
  assert.equal(saved.pe.active.jumps, 1);
  assert.equal(saved.pe.active.energy, 90);
  assert.equal(peFrame(saved.pe.active).remaining, 29_100);
  assert.deepEqual(saved.breakfast, state.breakfast);
  assert.deepEqual(saved.quiz, state.quiz);
  assert.equal(saved.language, 'zh-CN');
  assert.equal(saved.audio.sound, false);
  assert.equal(restorePe({ ...state.pe, active: { ...state.pe.active, energy: -3 } }, 'meal'), undefined);
  assert.equal(restorePe(state.pe, 'different'), undefined);
});
