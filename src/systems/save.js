import { restoreLevels } from './adventure.js';
import { syncProgress } from './sync.js';
import { choices, creatorChoices, defaultClothes, defaultHero, heroTypes } from '../characters/options.js';
import { restoreBreakfast } from './breakfast.js';
import { restoreQuiz, roundScore } from './quiz.js';
import { peJourney, restorePe, starBalance } from './pe.js';
import { emptyRoom, restoreRoom } from './reward-room.js';
import { restoreJourney } from './journey.js';

export const SAVE_KEY = 'suku-suku-hero';
const VERSION = 1;

function defaults() {
  return {
    version: VERSION,
    language: 'en',
    audio: { music: true, sound: true, narration: true, volume: 0.55 },
    hero: { ...defaultHero },
    created: false,
    room: emptyRoom(),
    journey: restoreJourney(),
  };
}

export function restore(raw) {
  const state = defaults();
  try {
    const saved = JSON.parse(raw);
    if (saved?.version !== VERSION) return state;
    if (saved.language === 'zh-CN') state.language = saved.language;
    for (const key of ['music', 'sound', 'narration']) {
      if (typeof saved.audio?.[key] === 'boolean') state.audio[key] = saved.audio[key];
    }
    const volume = saved.audio?.volume;
    if (Number.isFinite(volume)) state.audio.volume = Math.max(0, Math.min(1, volume));
    for (const [key, values] of Object.entries({ ...choices, ...creatorChoices })) {
      const value = saved.hero?.[key];
      if (Number.isInteger(value) && value >= 0 && value < values.length) state.hero[key] = value;
    }
    state.created = saved.created === true;
    if (state.created || saved.hero) {
      const hero = state.hero;
      hero.shirt ??= hero.style;
      hero.shirtColor ??= hero.color;
      for (const [key, value] of Object.entries(defaultClothes)) hero[key] ??= value;
      if (hero.accessory === 0) hero.extra ??= 0;
    }
    if (Object.hasOwn(heroTypes, saved.hero?.type)) state.hero.type = saved.hero.type;
    state.journey = restoreJourney(saved.journey);
    const breakfast = state.created && restoreBreakfast(saved.breakfast, state.journey.id);
    if (breakfast) state.breakfast = breakfast;
    state.journey.id ??= breakfast?.active?.id ?? breakfast?.last?.id ?? null;
    const quiz = restoreQuiz(saved.quiz, breakfast?.last?.id);
    if (quiz) state.quiz = quiz;
    const pe = restorePe(saved.pe, peJourney(state));
    if (pe) state.pe = pe;
    const levels = restoreLevels(saved.levels);
    if (levels) state.levels = levels;
    state.room = restoreRoom(saved.room);
    if (Object.keys(state.room.equipment).length) state.hero.equipment = { ...state.room.equipment };
  } catch {
    return state;
  }
  return state;
}

export function load() {
  try {
    return restore(localStorage.getItem(SAVE_KEY));
  } catch {
    return defaults();
  }
}

function summary(state) {
  const quiz = state.quiz && {
    mealId: state.quiz.mealId,
    rounds: state.quiz.rounds.map(round => ({ id: round.id, score: roundScore(round) })),
  };
  return { state, quiz, stars: starBalance(state) };
}

export function save(state) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    syncProgress(() => summary(state));
    return true;
  } catch {
    return false;
  }
}

export function resetHero(state) {
  state.hero = { ...defaultHero };
  state.created = false;
  delete state.breakfast;
  delete state.quiz;
  delete state.pe;
  delete state.levels;
  state.room = emptyRoom();
  state.journey = restoreJourney();
  save(state);
}
