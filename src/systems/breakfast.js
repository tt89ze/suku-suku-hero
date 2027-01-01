import { foodById, plateGroups } from '../data/breakfast-foods.js';
import { breakfastRules } from '../data/breakfast-rules.js';

const food = id => Object.hasOwn(foodById, id) ? foodById[id] : undefined;
const isBite = id => Boolean(food(id));
const isProduce = group => group === 'vegetable' || group === 'fruit';

export function newMeal(id) {
  return { id, bites: [], pending: null, drink: null };
}

// Sweets, fried snacks and sugary drinks in a meal.
export function junkCount(bites = []) {
  return bites.filter(id => foodById[id]?.group === 'sometimes' || id === 'soda' || id === 'chocolate-milk').length;
}

// The body gets rounder from sometimes foods, and from eating much more grains and protein than a plate needs.
export function heaviness(bites = []) {
  const mains = bites.filter(id => ['grain', 'protein'].includes(foodById[id]?.group)).length;
  return junkCount(bites) + Math.max(0, mains - 5);
}

export const plumpness = bites => Math.min(1, heaviness(bites) / 4);

export function mealStats(bites) {
  let streak = 0;
  const portions = Object.fromEntries(plateGroups.map(group => [group, 0]));
  for (const id of bites) {
    const item = food(id);
    if (!item) continue;
    if (item.group === 'drink') {
      portions.drink += 1;
      continue;
    }
    portions[item.group] += item.portion;
    streak = isProduce(item.group) ? 0 : streak + 1;
  }
  return { streak, portions };
}

export function mealEnergy(meal, includePendingDrink = false) {
  if (meal.rating && Number.isInteger(meal.energy)) return meal.energy;
  const { grain, protein, vegetable, fruit, sometimes } = mealStats(meal.bites).portions;
  const produce = vegetable + fruit;
  const total = Math.max(breakfastRules.energyPlatePortions, grain + protein + produce + sometimes);
  const filled = Math.min(grain / total, .25) + Math.min(protein / total, .25) + Math.min(produce / total, .5);
  const energy = Math.round(filled * breakfastRules.energyMax);
  // Completed v1 receipts written before energy snapshots keep their original PE starting energy.
  const drinkEnergy = id => {
    const item = food(id);
    if (item?.group !== 'drink') return 0;
    return meal.rating ? breakfastRules.legacyDrinkEnergy : item.gameEnergy;
  };
  const bonus = meal.bites.reduce((sum, id) => sum + drinkEnergy(id), drinkEnergy(meal.drink)) +
    (includePendingDrink ? drinkEnergy(meal.pending) : 0);
  return energy < breakfastRules.energyMax
    ? Math.min(breakfastRules.energyMax - 1, energy + bonus) : energy;
}

export function platePortions(meal, includePending = false) {
  return mealStats(includePending && meal.pending ? [...meal.bites, meal.pending] : meal.bites).portions;
}

export function hasRecoveryBite(meal, rules = breakfastRules) {
  const { bites } = meal;
  return bites.length === rules.maxBites &&
    mealStats(bites).streak === rules.lowAt &&
    mealStats(bites.slice(0, -1)).streak === rules.lowAt - 1;
}

export function canEat(meal, id, rules = breakfastRules) {
  const item = food(id);
  return Boolean(item && (meal.bites.length < rules.maxBites ||
    (isProduce(item.group) && hasRecoveryBite(meal, rules))));
}

export function pick(meal, id) {
  return canEat(meal, id) ? { ...meal, pending: id } : meal;
}

export function eat(meal, rules = breakfastRules) {
  if (!canEat(meal, meal.pending, rules)) return { meal, event: null };
  const next = { ...meal, bites: [...meal.bites, meal.pending], pending: null };
  if (food(meal.pending).group === 'drink') return { meal: next, event: null };
  const previous = mealStats(meal.bites);
  const { streak } = mealStats(next.bites);
  let event = null;
  if (streak === 0 && previous.streak > 0) event = 'recovery';
  else if (streak === rules.mumAt) event = 'mum';
  else if (streak === rules.dadAt) event = 'dad';
  else if (streak === rules.lowAt) event = 'low';
  return { meal: next, event };
}

export function rateBreakfast(bites, rules = breakfastRules) {
  const { grain, protein, vegetable, fruit } = mealStats(bites).portions;
  const produce = vegetable + fruit;
  const main = grain + protein + produce;
  const produceShare = main ? produce / main : 0;
  const rating = grain && protein && produce && produceShare >= rules.threeStarShare ? 3
    : produceShare >= rules.twoStarShare ? 2 : 1;
  return { rating, reward: rules.rewards[rating], produceShare };
}

export function finishBreakfast(progress, id) {
  if (!progress?.active || progress.active.id !== id || progress.last?.id === id) return progress;
  const result = rateBreakfast(progress.active.bites);
  const last = { id, bites: [...progress.active.bites], rating: result.rating, reward: result.reward,
    energy: mealEnergy(progress.active) };
  if (progress.active.drink) last.drink = progress.active.drink;
  return { active: null, last, earnedStars: progress.earnedStars + result.reward };
}

export function restoreBreakfast(raw, journeyId) {
  if (!raw || typeof raw !== 'object') return undefined;
  const valid = candidate => typeof candidate?.id === 'string' && candidate.id.length > 0 &&
    (!journeyId || candidate.id === journeyId) && Array.isArray(candidate.bites);
  const copyBites = list => {
    const bites = list.filter(isBite);
    const base = bites.slice(0, breakfastRules.maxBites);
    const extra = bites[breakfastRules.maxBites];
    return bites.length > base.length && canEat({ bites: base }, extra) ? [...base, extra] : base;
  };
  let active = null;
  let last = null;
  if (valid(raw.last) && [1, 2, 3].includes(raw.last.rating) && Number.isSafeInteger(raw.last.reward) && raw.last.reward > 0) {
    last = { id: raw.last.id, bites: copyBites(raw.last.bites), rating: raw.last.rating, reward: raw.last.reward };
    if (Number.isInteger(raw.last.energy) && raw.last.energy >= 0 && raw.last.energy <= breakfastRules.energyMax) {
      last.energy = raw.last.energy;
    }
    if (food(raw.last.drink)?.group === 'drink') last.drink = raw.last.drink;
  }
  if (valid(raw.active) && raw.active.id !== last?.id) {
    active = {
      id: raw.active.id, bites: copyBites(raw.active.bites),
      pending: null,
      drink: food(raw.active.drink)?.group === 'drink' ? raw.active.drink : null,
    };
    if (canEat(active, raw.active.pending)) active.pending = raw.active.pending;
  }
  if (!active && !last) return undefined;
  const earnedStars = last && Number.isSafeInteger(raw.earnedStars) && raw.earnedStars >= last.reward
    ? raw.earnedStars : last?.reward ?? 0;
  return { active, last, earnedStars };
}
