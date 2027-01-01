// Which of the six levels are done, and which one comes next (0 when all are done).
import { adventureLevels } from '../data/adventure.js';
import { heaviness } from './breakfast.js';
import { quizMode } from './quiz.js';

export function levelProgress(state) {
  const id = state.journey?.id;
  const meal = state.breakfast?.last;
  const pe = Boolean(state.pe?.last && state.pe.journey === id);
  const quiz = pe || Boolean(state.quiz && state.quiz.mealId === id && quizMode(state.quiz) === 'summary');
  const breakfast = quiz || Boolean(!state.breakfast?.active && meal?.id === id);
  const done = [breakfast, quiz, pe, ...adventureLevels.map(level => Boolean(state.levels?.[level]))];
  return { done, next: done.indexOf(false) + 1 };
}

// Roundness goes down slowly: each PE class with five or more good jumps takes away a third of it,
// so it takes three classes to get back to the usual shape. A game rule, not a medical formula.
export function bodyPoints(state) {
  const pe = state.pe && state.pe.journey === state.journey?.id ? state.pe.last : undefined;
  // Capped at the roundest the drawing gets, so that jumping always shows.
  const full = Math.min(4, heaviness(state.breakfast?.last?.bites));
  const rounds = pe?.rounds ?? 0;
  const at = done => full * Math.max(0, 3 - done) / 3;
  return { before: at(pe?.jumps >= 5 ? rounds - 1 : rounds), after: at(rounds) };
}

export const bodyPlump = state => Math.min(1, bodyPoints(state).after / 4);
