// Which of the six levels are done, and which one comes next (0 when all are done).
import { adventureLevels } from '../data/adventure.js';
import { breakfastRules } from '../data/breakfast-rules.js';
import { heaviness } from './breakfast.js';
import { quizMode } from './quiz.js';

export function levelProgress(state) {
  const id = state.journey?.id;
  const meal = state.breakfast?.last;
  const pe = Boolean(state.pe?.last && state.pe.journey === id);
  const quiz = pe || Boolean(state.quiz && state.quiz.mealId === id && quizMode(state.quiz) === 'summary');
  const breakfast = quiz || Boolean(!state.breakfast?.active && meal?.id === id &&
    heaviness(meal.bites) < breakfastRules.junkLimit);
  const done = [breakfast, quiz, pe, ...adventureLevels.map(level => Boolean(state.levels?.[level]))];
  return { done, next: done.indexOf(false) + 1 };
}

// Every five good jumps in today's PE class takes away one point of roundness. A game rule, not a medical formula.
export function bodyPoints(state) {
  const pe = state.pe && state.pe.journey === state.journey?.id ? state.pe.last : undefined;
  const before = heaviness(state.breakfast?.last?.bites);
  return { before, after: Math.max(0, before - Math.floor((pe?.jumps ?? 0) / 5)) };
}

export const bodyPlump = state => Math.min(1, bodyPoints(state).after / 4);
