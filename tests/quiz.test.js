import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { quizById, quizQuestions } from '../src/data/quiz-questions.js';
import { createQuiz, nextQuestion, quizMode, quizStats, retryQuestion, roundScore, submitAnswer } from '../src/systems/quiz.js';
import { restore } from '../src/systems/save.js';
import { installClassroom } from '../src/scenes/classroom.js';
import { classroomArtwork, classroomPanel } from '../src/scenes/classroom-view.js';
import { createSceneNavigator, SCENE } from '../src/scenes/navigation.js';
import { defaultHero } from '../src/characters/options.js';
import { messages } from '../src/localization/index.js';

const first = () => createQuiz('breakfast-one', () => 0);
const current = quiz => quiz.rounds[quiz.index];
const correct = quiz => quizById.get(current(quiz).id).correct;
const wrong = quiz => current(quiz).order.filter(id => id !== correct(quiz));
const saved = quiz => restore(JSON.stringify({
  version: 1, created: true, language: 'zh-CN', audio: { sound: false }, quiz,
  breakfast: { active: null, last: { id: 'breakfast-one', bites: [], rating: 1, reward: 10 }, earnedStars: 10 },
}));

const originalIds = ['drinks', 'plate', 'sometimes', 'breakfast', 'movement', 'exercise', 'food-choices', 'teeth'];

test('the 30 unique questions retain the original eight and have illustrated bilingual choices and feedback', () => {
  assert.deepEqual(quizQuestions.slice(0, 8).map(question => question.id), originalIds);
  assert.equal(quizQuestions.length, 30);
  assert.equal(quizById.size, 30);
  const artExists = id => ['classroom', 'breakfast'].some(folder =>
    existsSync(new URL(`../src/art/${folder}/${id}.svg`, import.meta.url)));
  for (const question of quizQuestions) {
    assert.equal(question.options.length, 3);
    assert.equal(new Set(question.options.map(option => option.id)).size, 3);
    assert.equal(question.options.filter(option => option.id === question.correct).length, 1);
    assert.ok(artExists(question.clue), question.id);
    assert.ok(question.options.every(option => artExists(option.illustration)), question.id);
    for (const locale of ['en', 'zh-CN']) {
      assert.ok(question.prompt[locale] && question.hint[locale] && question.explanation[locale]);
      assert.ok(question.options.every(option => option.label[locale]));
      assert.equal(new Set(question.options.map(option => option.label[locale])).size, 3);
    }
  }
  for (const locale of ['en', 'zh-CN']) {
    assert.equal(new Set(quizQuestions.map(question => question.prompt[locale])).size, 30);
  }
});

test('selection can cover all 30 questions and shuffle the correct answer into any position', () => {
  const one = first();
  const two = createQuiz('second', () => .999);
  assert.equal(new Set(one.rounds.map(round => round.id)).size, 5);
  assert.equal(new Set(two.rounds.map(round => round.id)).size, 5);
  assert.notDeepEqual(one.rounds, two.rounds);
  const pool = quizQuestions.map((_, index) => {
    let draw = quizQuestions.length - 1;
    return createQuiz('sample', () => draw-- === index ? 0 : .999).rounds[0].id;
  });
  assert.equal(new Set(pool).size, 30);
  assert.deepEqual(first(), one);
  const answerPositions = new Set();
  for (const value of [0, .4, .75, .999]) {
    const { rounds } = createQuiz('sample', () => value);
    assert.equal(new Set(rounds.map(round => round.id)).size, 5);
    for (const round of rounds) {
      const question = quizById.get(round.id);
      assert.deepEqual([...round.order].sort(), question.options.map(option => option.id).sort());
      answerPositions.add(round.order.indexOf(question.correct));
    }
  }
  assert.deepEqual(answerPositions, new Set([0, 1, 2]));
});

test('version 1 sessions with only original questions preserve saved attempts and earned stars', () => {
  const legacy = { mealId: 'breakfast-one', index: 0, retry: false,
    rounds: originalIds.slice(0, 5).map(id => ({ id, order: quizById.get(id).options.map(option => option.id).reverse(), attempts: [] })) };
  const hint = submitAnswer(legacy, wrong(legacy)[0]);
  const explanation = submitAnswer(retryQuestion(hint), correct(hint));
  for (const quiz of [hint, retryQuestion(hint), explanation]) {
    assert.deepEqual(saved(quiz).quiz, quiz);
    assert.deepEqual(quizStats(saved(quiz).quiz), quizStats(quiz));
  }
  let complete = explanation;
  while (quizMode(complete) !== 'summary') {
    if (quizMode(complete) === 'question') complete = submitAnswer(complete, correct(complete));
    complete = nextQuestion(complete);
  }
  assert.deepEqual(saved(complete).quiz, complete);
  assert.equal(quizStats(saved(complete).quiz).earned, 45);
});

test('all outcomes award 10, 5, or 2 stars and duplicate clicks cannot change them', () => {
  const quiz = first();
  const [one, two] = wrong(quiz);
  const right = submitAnswer(quiz, correct(quiz));
  assert.equal(quizMode(right), 'explanation');
  assert.equal(roundScore(current(right)), 10);
  assert.equal(submitAnswer(right, one), right);
  const missed = submitAnswer(quiz, one);
  assert.equal(quizMode(missed), 'hint');
  assert.equal(quizStats(missed).earned, 0);
  assert.equal(submitAnswer(missed, two), missed);
  const retry = retryQuestion(missed);
  assert.equal(quizMode(retry), 'question');
  assert.equal(submitAnswer(retry, one), retry);
  assert.equal(roundScore(current(submitAnswer(retry, correct(retry)))), 5);
  assert.equal(roundScore(current(submitAnswer(retry, two))), 2);
});

test('five resolved rounds complete the quiz with 10–50 stars, and viewing again has no reward side effect', () => {
  for (const allRight of [false, true]) {
    let quiz = first();
    for (let index = 0; index < 5; index++) {
      const [one, two] = wrong(quiz);
      quiz = allRight ? submitAnswer(quiz, correct(quiz)) : submitAnswer(retryQuestion(submitAnswer(quiz, one)), two);
      quiz = nextQuestion(quiz);
    }
    assert.equal(quizMode(quiz), 'summary');
    assert.deepEqual(quizStats(quiz), { earned: allRight ? 50 : 10, completed: 5, correct: allRight ? 5 : 0 });
    const reloaded = saved(quiz).quiz;
    assert.deepEqual(reloaded, quiz);
    assert.equal(nextQuestion(reloaded), reloaded);
    assert.equal(submitAnswer(reloaded, 'water'), reloaded);
  }
});

test('reload preserves both the shuffled order and the current attempt, rejecting invalid saves', () => {
  const quiz = first();
  const hint = submitAnswer(quiz, wrong(quiz)[0]);
  for (const state of [hint, retryQuestion(hint), submitAnswer(retryQuestion(hint), correct(hint))]) {
    const restored = saved(state);
    assert.deepEqual(restored.quiz, state);
    assert.equal(restored.language, 'zh-CN');
    assert.equal(restored.audio.sound, false);
    assert.equal(restored.breakfast.earnedStars, 10);
  }
  assert.equal(saved({ ...hint, index: 5 }).quiz, undefined);
  assert.equal(saved({ ...hint, mealId: 'different' }).quiz, undefined);
});

test('question, hint and explanation keep their content in the classroom composition', () => {
  const quiz = first();
  const question = quizById.get(current(quiz).id);
  const hint = submitAnswer(quiz, wrong(quiz)[0]);
  const explanation = submitAnswer(retryQuestion(hint), correct(quiz));
  const assets = { get: id => ({ src: `/${id}.svg` }) };

  for (const text of Object.values(messages)) {
    const render = state => classroomPanel(text, state, 25, assets, defaultHero);
    for (const state of [quiz, hint, explanation]) {
      const html = render(state);
      assert.match(html, /class="quiz-board">\s*<h1/);
      assert.match(html, /class="quiz-speech"/);
      assert.match(html, /class="quiz-teacher"><img src="\/teacher\.svg"/);
      assert.ok(html.includes(question.prompt[text.locale]));
    }
    assert.equal([...render(quiz).matchAll(/data-quiz-answer=/g)].length, 3);
    const questionBar = render(quiz).split('<div class="quiz-wall">')[0];
    assert.ok(questionBar.includes(`<p class="quiz-guidance">${text.quiz.guidance}</p>`));
    assert.doesNotMatch(render(quiz), /quiz-hearts/);
    assert.match(render(hint), /data-action="quiz-retry"/);
    assert.ok(render(hint).includes(question.hint[text.locale]));
    assert.match(render(explanation), /data-action="quiz-next"/);
    assert.ok(render(explanation).includes(question.explanation[text.locale]));
  }
  assert.match(classroomArtwork(quiz, defaultHero), /quiz-desk[\s\S]*quiz-hand-left[\s\S]*quiz-hand-right/);
});

test('scene integration routes breakfast to S9, S10, retry, S11, and the next S9', async () => {
  const source = new EventTarget();
  source.querySelector = () => null;
  source.querySelectorAll = () => [];
  const navigation = createSceneNavigator({ beforeLeave() {}, render() {}, afterEnter() {} });
  const state = { hero: {}, audio: {}, breakfast: { earnedStars: 30 } };
  const original = globalThis.matchMedia;
  globalThis.matchMedia = () => ({ matches: true });
  try {
    const classroom = installClassroom({
      navigation, stage: source, state, persist() {}, audio: { effect() {} }, speak() {},
    });
    navigation.register(SCENE.BREAKFAST_RESULTS, {});
    navigation.go(SCENE.BREAKFAST_RESULTS);
    classroom.open({ hero: {}, breakfast: { id: 'test' } });
    assert.equal(navigation.current.id, SCENE.CLASSROOM);
    function checkSubtitle() {
      const { scene, data } = navigation.current;
      for (const text of Object.values(messages)) {
        assert.ok(scene.caption(text, data));
        assert.equal(scene.caption(text, data), scene.instruction(text, data));
      }
    }
    checkSubtitle();
    assert.match(navigation.current.scene.caption(messages.en), /question on the chalkboard/);
    assert.match(navigation.current.scene.caption(messages['zh-CN']), /看看黑板上的题目，再选出正确答案。/);
    function click(dataset) {
      const event = new Event('click');
      Object.defineProperty(event, 'target', { value: { closest: () => ({ dataset, classList: { add() {} } }) } });
      source.dispatchEvent(event);
    }
    click({ quizAnswer: wrong(state.quiz)[0] });
    await new Promise(resolve => setTimeout(resolve, 65));
    assert.equal(navigation.current.id, SCENE.CLASSROOM_HINT);
    checkSubtitle();
    click({ action: 'quiz-retry' });
    assert.equal(navigation.current.id, SCENE.CLASSROOM);
    checkSubtitle();
    assert.match(navigation.current.scene.caption(messages['zh-CN']), /根据提示，选另一个答案。/);
    click({ quizAnswer: correct(state.quiz) });
    await new Promise(resolve => setTimeout(resolve, 65));
    assert.equal(navigation.current.id, SCENE.CLASSROOM_EXPLANATION);
    checkSubtitle();
    click({ action: 'quiz-next' });
    assert.equal(navigation.current.id, SCENE.CLASSROOM);
    assert.equal(state.quiz.index, 1);
    assert.equal(quizStats(state.quiz).earned, 5);

    for (const question of quizQuestions) {
      const otherRounds = first().rounds.filter(round => round.id !== question.id).slice(0, 4);
      const order = question.options.map(option => option.id).reverse();
      const quiz = { ...first(), rounds: [{ id: question.id, order, attempts: [] }, ...otherRounds] };
      const hint = submitAnswer(quiz, wrong(quiz)[0]);
      const retry = retryQuestion(hint);
      const explanation = submitAnswer(retry, question.correct);
      for (const [progress, content] of [[quiz, question.prompt], [hint, question.hint],
        [retry, question.prompt], [explanation, question.explanation]]) {
        state.quiz = progress;
        classroom.resume();
        checkSubtitle();
        const { scene, data } = navigation.current;
        for (const text of Object.values(messages)) {
          const caption = scene.caption(text, data);
          assert.ok(caption.includes(content[text.locale]), question.id);
          if (progress === quiz || progress === retry) {
            const choices = order.map((id, index) => {
              const label = question.options.find(option => option.id === id).label[text.locale];
              return `${'ABC'[index]}. ${label}`;
            });
            assert.ok(caption.endsWith(choices.join(text.quiz.pause) + text.quiz.stop), question.id);
          }
        }
      }
    }
  } finally {
    globalThis.matchMedia = original;
  }
});
