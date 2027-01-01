import { peJourney, spentStars } from './pe.js';
import { SCENE } from '../scenes/navigation.js';

export function newJourneyId() {
  return Array.from(crypto.getRandomValues(new Uint32Array(4)), value => value.toString(16).padStart(8, '0')).join('');
}

export function restoreJourney(raw) {
  const validId = value => typeof value === 'string' && value.length > 0 && value.length <= 96;
  const count = value => Number.isSafeInteger(value) && value >= 0 ? value : 0;
  const morningScene = [SCENE.WAKE_UP, SCENE.MUM_CALLS, SCENE.TABLE].includes(raw?.morningScene)
    ? raw.morningScene : SCENE.WAKE_UP;
  return { id: validId(raw?.id) ? raw.id : null,
    morningScene, previousStars: count(raw?.previousStars), completedCount: count(raw?.completedCount),
    lastCompletedId: validId(raw?.lastCompletedId) ? raw.lastCompletedId : null };
}

export function journeyComplete(state) {
  return Boolean(state.pe?.last && state.pe.bonusAwarded && state.pe.journey === peJourney(state));
}

export function beginJourney(state, persist, id = newJourneyId(), { morningScene = SCENE.WAKE_UP } = {}) {
  if (!state.created || !id || id === state.journey.id) return false;
  const { breakfast, quiz, pe, levels, ...permanent } = state;
  const room = { ...state.room, visited: false };
  const complete = journeyComplete(state);
  // Keep historical purchase costs covered so they do not consume this run's stars.
  const next = { ...permanent, room, journey: { id, morningScene, previousStars: spentStars(state),
    completedCount: state.journey.completedCount + Number(complete),
    lastCompletedId: complete ? state.journey.id : state.journey.lastCompletedId } };
  if (!persist(next)) return false;
  delete state.breakfast;
  delete state.quiz;
  delete state.pe;
  delete state.levels;
  Object.assign(state, next);
  return true;
}
