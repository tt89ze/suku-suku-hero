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
