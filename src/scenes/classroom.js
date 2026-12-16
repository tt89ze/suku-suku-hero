import { quizById } from '../data/quiz-questions.js';
import { createQuiz, nextQuestion, quizMode, retryQuestion, roundScore, submitAnswer } from '../systems/quiz.js';
import { starBalance } from '../systems/pe.js';
import { classroomArtwork, classroomPanel } from './classroom-view.js';
import { SCENE } from './navigation.js';

const routes = {
  question: SCENE.CLASSROOM, hint: SCENE.CLASSROOM_HINT,
  explanation: SCENE.CLASSROOM_EXPLANATION, summary: SCENE.CLASSROOM_EXPLANATION,
};

export function installClassroom({ navigation, state, persist, stage, assets, audio, speak, openPe }) {
  const effect = id => audio.effect(id, state.audio);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const quiz = () => state.quiz;

  function go(hero, cue) {
    return navigation.go(routes[quizMode(quiz())], { data: { hero, cue }, restart: true });
  }

  function describe(text) {
    const labels = text.quiz;
    const mode = quizMode(quiz());
    if (mode === 'summary') return labels.encouragement;
    const round = quiz().rounds[quiz().index];
    const question = quizById.get(round.id);
    if (mode === 'hint') return `${labels.hintLead} ${question.hint[text.locale]}`;
    if (mode === 'explanation') return `${roundScore(round) > 2 ? labels.correctTitle : labels.learnedVoice} ${question.explanation[text.locale]}`;
    const preview = round.order.map((id, position) => {
      const label = question.options.find(option => option.id === id).label[text.locale];
      return `${'ABC'[position]}. ${label}`;
    });
    const guidance = quiz().retry ? labels.retryGuidance : labels.guidance;
    return [question.prompt[text.locale], guidance, preview.join(labels.pause) + labels.stop].join(' ');
  }

  function update(next, data, cue) {
    if (next === quiz()) return;
    state.quiz = next;
    persist();
    go(data.hero, cue);
  }

  function enter({ data, signal }) {
    const mode = quizMode(quiz());
    let busy = false;
    let timer;
    const renderCelebration = () => {
      if (!motion.matches && ['correct', 'celebrate'].includes(data.cue)) {
        stage.querySelector('.quiz-board')?.animate([
          { transform: 'scale(.92)' }, { transform: 'scale(1.05)', offset: .54 }, { transform: 'scale(1)' },
        ], { duration: 400, easing: 'ease-out' });
      }
    };
    if (data.cue) effect('quiz-' + data.cue);
    renderCelebration();
    signal.addEventListener('abort', () => clearTimeout(timer), { once: true });
    stage.addEventListener('click', event => {
      const target = event.target.closest('button');
      if (!target || busy) return;
      const answer = target.dataset.quizAnswer;
      const action = target.dataset.action;
      if (answer && mode === 'question') {
        const next = submitAnswer(quiz(), answer);
        if (next === quiz()) return;
        // Save before the animation so a reload returns to the correct feedback.
        state.quiz = next;
        persist();
        busy = true;
        stage.querySelectorAll('[data-quiz-answer]').forEach(button => { button.disabled = true; });
        target.classList.add('quiz-selected');
        effect('quiz-select');
        timer = setTimeout(() => {
          const feedback = quizMode(next);
          go(data.hero, feedback === 'hint' ? 'wrong' : roundScore(next.rounds[next.index]) > 2 ? 'correct' : 'reward');
        }, motion.matches ? 45 : 215);
        return;
      }
      if (action === 'quiz-retry') update(retryQuestion(quiz()), data, 'hint');
      if (action === 'quiz-next') {
        const next = nextQuestion(quiz());
        update(next, data, quizMode(next) === 'summary' ? 'celebrate' : 'next');
      }
      if (action === 'quiz-pe' && mode === 'summary') {
        openPe({ ...data.hero });
      }
    }, { signal });
  }

  for (const id of new Set(Object.values(routes))) {
    navigation.register(id, {
      layout: 'classroom', track: 'classroom', background: 'classroom', assetScene: SCENE.CLASSROOM,
      instruction: describe,
      caption: describe,
      render: (text, data) => classroomPanel(text, quiz(), starBalance(state), assets, data.hero),
      renderArt: (_text, data) => classroomArtwork(quiz(), data.hero),
      enter,
      assetsReady() {
        if (stage.querySelector('.quiz-picture-fallback')) navigation.refresh();
      },
    });
  }

  return {
    open({ hero, breakfast }) {
      if (quiz()?.mealId === breakfast.id) return go(hero);
      state.quiz = createQuiz(breakfast.id);
      persist();
      return go(hero, 'ambience');
    },
    resume() { return quiz() ? go({ ...state.hero }) : false; },
  };
}
