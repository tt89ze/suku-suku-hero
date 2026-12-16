import { quizById, quizQuestions } from '../data/quiz-questions.js';

export const QUIZ_LENGTH = 5;

function shuffle(values, random) {
  const copy = [...values];
  for (let last = copy.length - 1; last > 0; last--) {
    const index = Math.floor(random() * (last + 1));
    [copy[last], copy[index]] = [copy[index], copy[last]];
  }
  return copy;
}

export function createQuiz(mealId, random = Math.random) {
  return {
    mealId, index: 0, retry: false,
    rounds: shuffle(quizQuestions, random).slice(0, QUIZ_LENGTH).map(question => ({
      id: question.id, order: shuffle(question.options.map(option => option.id), random), attempts: [],
    })),
  };
}

export function roundScore(round) {
  const correct = quizById.get(round.id).correct;
  if (round.attempts[0] === correct) return 10;
  if (round.attempts[1] === correct) return 5;
  return round.attempts.length === 2 ? 2 : 0;
}

export function quizStats(quiz) {
  return quiz.rounds.reduce((sum, round) => {
    const reward = roundScore(round);
    return {
      earned: sum.earned + reward,
      completed: sum.completed + Number(reward > 0),
      correct: sum.correct + Number(reward > 2),
    };
  }, { earned: 0, completed: 0, correct: 0 });
}

export function quizMode(quiz) {
  const round = quiz.rounds[quiz.index];
  if (!round) return 'summary';
  if (roundScore(round)) return 'explanation';
  return round.attempts.length && !quiz.retry ? 'hint' : 'question';
}

export function submitAnswer(quiz, optionId) {
  if (quizMode(quiz) !== 'question') return quiz;
  const round = quiz.rounds[quiz.index];
  if (!round.order.includes(optionId) || round.attempts.includes(optionId)) return quiz;
  const rounds = [...quiz.rounds];
  rounds[quiz.index] = { ...round, attempts: [...round.attempts, optionId] };
  return { ...quiz, retry: false, rounds };
}

export function retryQuestion(quiz) {
  return quizMode(quiz) === 'hint' ? { ...quiz, retry: true } : quiz;
}

export function nextQuestion(quiz) {
  return quizMode(quiz) === 'explanation' ? { ...quiz, index: quiz.index + 1 } : quiz;
}

export function restoreQuiz(saved, mealId) {
  if (!mealId || saved?.mealId !== mealId || !Array.isArray(saved.rounds) || saved.rounds.length !== QUIZ_LENGTH) return;
  if (!Number.isInteger(saved.index) || saved.index < 0 || saved.index > QUIZ_LENGTH) return;
  const rounds = [];
  for (const [index, round] of saved.rounds.entries()) {
    const question = quizById.get(round?.id);
    if (!question || rounds.some(item => item.id === round.id)) return;
    if (!Array.isArray(round.order) || new Set(round.order).size !== 3 || round.order.length !== 3 ||
      !question.options.every(option => round.order.includes(option.id))) return;
    if (!Array.isArray(round.attempts) || round.attempts.length > 2 || new Set(round.attempts).size !== round.attempts.length ||
      !round.attempts.every(id => round.order.includes(id)) ||
      (round.attempts.length === 2 && round.attempts[0] === question.correct)) return;
    if ((index < saved.index && !roundScore(round)) || (index > saved.index && round.attempts.length)) return;
    rounds.push({ id: round.id, order: [...round.order], attempts: [...round.attempts] });
  }
  const current = rounds[saved.index];
  const retry = Boolean(saved.retry === true && current?.attempts.length === 1 && !roundScore(current));
  return { mealId, index: saved.index, retry, rounds };
}
