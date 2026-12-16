import { icon } from '../art/icons.js';
import { heroHandSvg } from '../characters/hero-hand.js';
import { button, sceneHeading } from '../components/game-ui.js';
import { quizById } from '../data/quiz-questions.js';
import { quizMode, quizStats, roundScore } from '../systems/quiz.js';

const picture = (assets, id, alt = '') => {
  const image = assets.get(id);
  return image ? `<img src="${image.src}" alt="${alt}" draggable="false">` : '<span class="quiz-picture-fallback" aria-hidden="true"></span>';
};

function progress(text, quiz, total, guidance) {
  const { completed } = quizStats(quiz);
  const heading = text.progress(Math.min(quiz.index + 1, quiz.rounds.length), quiz.rounds.length);
  return `<div class="quiz-meta"><div class="quiz-progress">
    <p>${heading}</p>
    <div class="quiz-steps" role="progressbar" aria-label="${text.completed}" aria-valuemin="0" aria-valuemax="${quiz.rounds.length}" aria-valuenow="${completed}">
      ${quiz.rounds.map((_, index) => `<i class="${index < completed ? 'done' : index === quiz.index ? 'current' : ''}"></i>`).join('')}
    </div></div>
    ${guidance ? `<p class="quiz-guidance">${guidance}</p>` : ''}
    <span class="quiz-balance" aria-label="${text.balance} ${total}">${icon('star')}${total}</span></div>`;
}

export function classroomPanel(text, quiz, total, assets, hero) {
  const labels = text.quiz;
  const locale = text.locale;
  const mode = quizMode(quiz);
  const stats = quizStats(quiz);
  if (mode === 'summary') {
    return `${progress(labels, quiz, total)}
    <div class="quiz-wall">
      <div class="quiz-board">${sceneHeading(labels.completion, 'quiz-title')}
        <div class="quiz-trophy" aria-hidden="true">${icon('star')}${icon('star')}${icon('star')}</div>
      </div>
      ${teacherPanel(assets, labels.encouragement)}
    </div>
    <div class="quiz-desk-controls">
      <dl class="quiz-result-grid">
        <div><dt>${labels.correctCount}</dt><dd>${stats.correct}/${quiz.rounds.length}</dd></div>
        <div><dt>${labels.completed}</dt><dd>${stats.completed}/${quiz.rounds.length}</dd></div>
        <div><dt>${labels.earned}</dt><dd>+${stats.earned} ${icon('star')}</dd></div>
        <div><dt>${labels.balance}</dt><dd>${total} ${icon('star')}</dd></div>
      </dl>
      ${button({ action: 'quiz-pe', label: labels.continue, variant: 'primary', trailing: 'arrow' })}
    </div>`;
  }

  const round = quiz.rounds[quiz.index];
  const question = quizById.get(round.id);
  const correct = question.options.find(option => option.id === question.correct);
  const earned = roundScore(round);
  const title = mode === 'hint' ? labels.hintTitle : mode === 'explanation'
    ? earned > 2 ? labels.correctTitle : labels.learnedTitle : question.prompt[locale];
  const cards = round.order.map((id, position) => {
    const option = question.options.find(choice => choice.id === id);
    const tried = round.attempts.includes(id);
    const selected = mode === 'hint' && tried;
    return `<button class="quiz-option${selected ? ' tried' : ''}" data-quiz-answer="${id}" ${mode === 'hint' || tried ? 'disabled' : ''}>
      <span class="quiz-letter" aria-hidden="true">${selected ? icon('close') : 'ABC'[position]}</span>
      ${picture(assets, option.illustration)}<span>${option.label[locale]}</span></button>`;
  }).join('');

  const guidance = mode === 'question' ? (quiz.retry ? labels.retryGuidance : labels.guidance) : '';
  const teacherLine = mode === 'explanation' ? question.explanation[locale]
    : mode === 'hint' || quiz.retry ? question.hint[locale] : labels.teacherPrompt(text.options.name[hero.name]);
  return `${progress(labels, quiz, total, guidance)}
  <div class="quiz-wall">
    <div class="quiz-board">
      ${sceneHeading(title, 'quiz-title')}
      ${mode === 'question' ? '' : `<p class="quiz-board-question">${question.prompt[locale]}</p>`}
    </div>
    ${teacherPanel(assets, teacherLine)}
  </div>
  <div class="quiz-desk-controls">
    ${mode === 'explanation'
      ? `<div class="quiz-reveal" role="status">${icon('check')}${picture(assets, correct.illustration)}
          <div><small>${labels.correctAnswer}</small><strong>${correct.label[locale]}</strong></div>
          <b class="quiz-balance">+${earned} ${icon('star')}</b></div>
        ${button({ action: 'quiz-next', label: quiz.index + 1 === quiz.rounds.length ? labels.results : labels.next, variant: 'primary', trailing: 'arrow' })}`
      : `<div class="quiz-options" role="group" aria-label="${labels.choose}">${cards}</div>
        ${mode === 'hint' ? button({ action: 'quiz-retry', label: labels.tryAgain, variant: 'primary', trailing: 'arrow' }) : ''}`}
  </div>`;
}

function teacherPanel(assets, line) {
  return `<div class="quiz-dialogue">
    <p class="quiz-speech">${line}</p>
    <div class="quiz-teacher">${picture(assets, 'teacher')}</div>
  </div>`;
}

export function classroomArtwork(quiz, hero) {
  return `<div class="classroom-artwork" aria-hidden="true">
    <div class="quiz-desk"></div>
    <div class="quiz-hand quiz-hand-left">${heroHandSvg(hero)}</div><div class="quiz-hand quiz-hand-right">${heroHandSvg(hero)}</div>
    ${quizMode(quiz) === 'explanation' ? `<div class="quiz-confetti">${Array.from({ length: 12 }, (_, i) => `<i style="--index:${i}"></i>`).join('')}</div>` : ''}
  </div>`;
}
