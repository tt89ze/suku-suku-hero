import { peRules as rules } from '../data/pe-rules.js';
import { mealEnergy } from './breakfast.js';
import { quizMode, quizStats } from './quiz.js';

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export function initialPeEnergy(breakfast) {
  return Array.isArray(breakfast?.bites) ? mealEnergy(breakfast) : rules.fallbackEnergy;
}

export function createPeSession(id, energy, practice = false) {
  return {
    id, practice, countdown: practice ? 0 : rules.countdown, paused: false, elapsed: 0, ropeStart: 0, lastCycle: -1, lockUntil: 0,
    jumps: 0, energy: clamp(Number.isFinite(energy) ? energy : rules.fallbackEnergy, rules.energyMin, rules.energyMax),
  };
}

export function peFrame(session) {
  const countdown = session.countdown;
  const duration = session.practice ? rules.practiceCycles * rules.cycle : rules.duration;
  const active = Math.max(0, session.elapsed - countdown);
  const ropeTime = Math.max(0, active - session.ropeStart);
  const phase = ropeTime % rules.cycle;
  const cycle = Math.floor(ropeTime / rules.cycle);
  const full = !session.practice && session.jumps >= rules.goalJumps && session.energy >= rules.energyMax;
  const finished = active >= duration || full;
  const ready = session.elapsed >= countdown && !finished;
  const available = ready && !session.paused && phase >= rules.ground - rules.tolerance &&
    phase <= rules.ground + rules.tolerance && session.lastCycle !== cycle && session.elapsed >= session.lockUntil;
  return { active, phase, cycle, ready, available, finished, remaining: Math.max(0, duration - active),
    countdown: Math.max(0, countdown - session.elapsed) };
}

export function advancePe(session, delta) {
  if (session.paused || !Number.isFinite(delta) || delta <= 0) return;
  const limit = session.practice ? rules.cycle * rules.practiceCycles : session.countdown + rules.duration;
  session.elapsed = Math.min(limit, session.elapsed + delta);
}

export function pausePe(session) {
  if (session && !peFrame(session).finished) session.paused = true;
}

export function missPe(session) {
  if (session.practice) return 0;
  const lost = Math.min(session.jumps, rules.jumpScore);
  session.jumps -= lost;
  return lost;
}

export function jumpPe(session) {
  const frame = peFrame(session);
  if (!frame.ready || session.paused || session.elapsed < session.lockUntil || session.lastCycle === frame.cycle) return;
  session.lastCycle = frame.cycle;
  if (frame.available) {
    session.lockUntil = session.elapsed + rules.jumpDuration;
    session.jumps += 1;
    if (!session.practice) session.energy = Math.min(rules.energyMax, session.energy + rules.recovery);
    return 'success';
  }
  session.lockUntil = session.elapsed + rules.missDuration;
  // In practice keep the three cue slots, even when a player jumps early.
  if (!session.practice) {
    session.ropeStart = frame.active;
    session.lastCycle = -1;
  }
  missPe(session);
  return 'miss';
}

// Football and basketball: press when the moving marker is inside the zone.
export const shotLimit = 6;
const zones = { football: [[0.08, 0.38], [0.62, 0.92], [0.35, 0.65]], basketball: [[0.36, 0.64]] };
export const zoneFor = (sport, shots) => zones[sport][shots % zones[sport].length];
export const createShootout = energy => ({ shots: 0, hits: 0, energy, done: false });

export function shoot(game, sport, position) {
  if (game.done) return;
  const [from, to] = zoneFor(sport, game.shots);
  const right = position >= from && position <= to;
  game.shots += 1;
  if (right) {
    game.hits += 1;
    game.energy = Math.min(rules.energyMax, game.energy + rules.recovery);
  }
  game.done = game.shots === shotLimit || (game.hits >= 3 && game.energy === rules.energyMax);
  return right ? 'right' : 'wrong';
}

export function finishSport(state, sport, game, id) {
  const progress = state.pe;
  if (!progress || !game.done || progress.last?.id === id) return;
  const bonus = !progress.bonusAwarded && Boolean(progress.journey && progress.journey === peJourney(state)) ? rules.bonus : 0;
  const reward = peReward(game.hits * 2);
  state.pe = {
    ...progress, active: null, bonusAwarded: progress.bonusAwarded || bonus > 0,
    earnedStars: progress.earnedStars + reward,
    last: { id, sport, jumps: game.hits * 2, energy: game.energy, reward, bonus },
  };
  return state.pe.last;
}

export function peReward(jumps) {
  return rules.rewards.find(([threshold]) => jumps >= threshold)?.[1] ?? rules.rewards.at(-1)[1];
}

export function peJourney(state) {
  const breakfast = state.breakfast?.last;
  const quiz = state.quiz;
  return breakfast && quiz?.mealId === breakfast.id && quizMode(quiz) === 'summary' ? breakfast.id : undefined;
}

export function earnedStars(state) {
  return (state.journey?.previousStars ?? 0) + (state.breakfast?.earnedStars ?? 0) + (state.quiz ? quizStats(state.quiz).earned : 0) +
    (state.pe?.earnedStars ?? 0) +
    Object.values(state.levels ?? {}).reduce((sum, stars) => sum + stars, 0) + (state.pe?.bonusAwarded ? rules.bonus : 0);
}

export function starBalance(state) {
  return Math.max(0, earnedStars(state) - spentStars(state));
}

export function spentStars(state) {
  return Object.values(state.room?.owned ?? {}).reduce((sum, price) => sum + price, 0);
}

export function finishPe(state, sessionId) {
  const progress = state.pe;
  const active = progress?.active;
  if (!active || active.id !== sessionId || active.id === progress.last?.id || active.practice || !peFrame(active).finished) return;
  const bonus = !progress.bonusAwarded && Boolean(progress.journey && progress.journey === peJourney(state)) ? rules.bonus : 0;
  const reward = peReward(active.jumps);
  state.pe = {
    ...progress, active: null, bonusAwarded: progress.bonusAwarded || bonus > 0,
    earnedStars: progress.earnedStars + reward,
    last: { id: active.id, jumps: active.jumps, energy: active.energy, reward, bonus },
  };
  return state.pe.last;
}

export function restorePe(raw, journey) {
  if (!journey || raw?.journey !== journey) return;
  const number = (value, min, max) => Number.isFinite(value) && value >= min && value <= max;
  const maxJumps = Math.ceil(rules.duration / rules.cycle);
  const valid = value => typeof value?.id === 'string' && value.id.length > 0 &&
    Number.isInteger(value.jumps) && number(value.jumps, 0, maxJumps) && number(value.energy, rules.energyMin, rules.energyMax);
  const last = valid(raw.last) && raw.last.reward === peReward(raw.last.jumps) &&
    [0, rules.bonus].includes(raw.last.bonus) ? {
      ...(Object.hasOwn(zones, raw.last.sport) && { sport: raw.last.sport }),
      id: raw.last.id, jumps: raw.last.jumps, energy: raw.last.energy, reward: raw.last.reward, bonus: raw.last.bonus,
    } : null;
  const saved = raw.active;
  // Older rounds were saved with a three-second countdown and no explicit duration.
  const countdown = saved?.countdown === rules.countdown ? rules.countdown : 3_000;
  const activeTime = Math.max(0, saved?.elapsed - countdown);
  const active = valid(saved) && saved.id !== last?.id && !saved.practice &&
    number(saved.elapsed, 0, countdown + rules.duration - .001) &&
    number(saved.ropeStart, 0, activeTime) && Number.isInteger(saved.lastCycle) &&
    number(saved.lastCycle, -1, Math.floor((activeTime - saved.ropeStart) / rules.cycle)) &&
    number(saved.lockUntil, 0, saved.elapsed + rules.jumpDuration) ? {
      ...createPeSession(saved.id, saved.energy), countdown, paused: true, elapsed: saved.elapsed, ropeStart: saved.ropeStart,
      lastCycle: saved.lastCycle, lockUntil: saved.lockUntil, jumps: saved.jumps,
    } : null;
  if (!active && !last && (raw.active !== null || raw.last !== null)) return;
  const earnedStars = last && Number.isSafeInteger(raw.earnedStars) && raw.earnedStars >= last.reward ? raw.earnedStars : last?.reward ?? 0;
  return { journey, active, last, earnedStars, bonusAwarded: Boolean(last && (last.bonus || raw.bonusAwarded === true)) };
}
