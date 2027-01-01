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

// Football and basketball: the ball is thrown at a point on a 1000 x 600 court.
export const shotLimit = 6;
export const createShootout = energy => ({ shots: 0, hits: 0, energy, done: false });

// targetX is where the goalkeeper, or the middle of the hoop, is when the ball leaves the hand.
export function judgeShot(sport, aim, targetX) {
  if (sport === 'basketball') {
    const dx = Math.abs(aim.x - targetX);
    const dy = Math.abs(aim.y - 220);
    if (dx <= 60 && dy <= 75) return 'goal';
    return dx <= 110 && dy <= 125 ? 'post' : 'wide';
  }
  const inside = aim.x > 262 && aim.x < 738 && aim.y > 152 && aim.y < 370;
  if (!inside) return aim.x > 232 && aim.x < 768 && aim.y > 122 && aim.y < 390 ? 'post' : 'wide';
  // The top corners are out of the goalkeeper's reach.
  return Math.abs(aim.x - targetX) < 85 && aim.y > 195 ? 'saved' : 'goal';
}

export function scoreShot(game, right) {
  if (game.done) return false;
  game.shots += 1;
  if (right) {
    game.hits += 1;
    game.energy = Math.min(rules.energyMax, game.energy + rules.recovery);
  }
  game.done = game.shots === shotLimit || (game.hits >= 3 && game.energy === rules.energyMax);
  return true;
}

export function finishSport(state, sport, game, id) {
  const progress = state.pe;
  if (!progress || !game.done || progress.last?.id === id) return;
  const bonus = !progress.bonusAwarded && Boolean(progress.journey && progress.journey === peJourney(state)) ? rules.bonus : 0;
  const reward = peReward(game.hits * 2);
  state.pe = {
    ...progress, active: null, bonusAwarded: progress.bonusAwarded || bonus > 0,
    earnedStars: progress.earnedStars + reward,
    last: { id, sport, jumps: game.hits * 2, energy: game.energy, reward, bonus, ...workouts(progress, game.hits * 2) },
  };
  return state.pe.last;
}

// How many of today's PE classes had five or more good jumps. It shapes the hero (see progress.js).
function workouts(progress, jumps) {
  const rounds = (progress.last?.rounds ?? 0) + (jumps >= 5 ? 1 : 0);
  return rounds ? { rounds } : {};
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
    last: { id: active.id, jumps: active.jumps, energy: active.energy, reward, bonus, ...workouts(progress, active.jumps) },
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
      ...(['football', 'basketball'].includes(raw.last.sport) && { sport: raw.last.sport }),
      id: raw.last.id, jumps: raw.last.jumps, energy: raw.last.energy, reward: raw.last.reward, bonus: raw.last.bonus,
      ...(Number.isInteger(raw.last.rounds) && raw.last.rounds > 0 && { rounds: raw.last.rounds }),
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
