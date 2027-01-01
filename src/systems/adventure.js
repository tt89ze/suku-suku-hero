import { adventureLevels, habits, levelStars, marketItems, plateNeeds, plateSections, sectionOf } from '../data/adventure.js';
import { foodById, foods } from '../data/breakfast-foods.js';

function shuffle(values, random) {
  const copy = [...values];
  for (let last = copy.length - 1; last > 0; last--) {
    const index = Math.floor(random() * (last + 1));
    [copy[last], copy[index]] = [copy[index], copy[last]];
  }
  return copy;
}

const pickSome = (values, count, random) => shuffle(values, random).slice(0, count);

export function createRound(level, random = Math.random) {
  if (level === 4) {
    const items = [true, false].flatMap(everyday =>
      pickSome(marketItems.filter(item => item.everyday === everyday), 5, random));
    return { level, items: shuffle(items, random), index: 0, mistakes: 0, done: false };
  }
  if (level === 5) {
    const tray = plateSections.flatMap(section => pickSome(
      foods.filter(food => sectionOf(food.group) === section), plateNeeds[section], random).map(food => food.id));
    return { level, tray: shuffle(tray, random), placed: {}, selected: null, mistakes: 0, done: false };
  }
  return { level: 6, cards: shuffle([...habits, ...habits], random), open: [], matched: [], tries: 0, done: false };
}

// Each move returns 'right', 'wrong' or undefined (ignored).
export function sortItem(round, everyday) {
  if (round.done) return;
  const right = round.items[round.index].everyday === everyday;
  if (!right) round.mistakes += 1;
  round.index += 1;
  round.done = round.index === round.items.length;
  return right ? 'right' : 'wrong';
}

export function placeFood(round, id, section) {
  if (round.done || !round.tray.includes(id) || round.placed[id] || !plateSections.includes(section)) return;
  if (sectionOf(foodById[id].group) !== section) {
    round.mistakes += 1;
    return 'wrong';
  }
  round.placed[id] = section;
  round.selected = null;
  round.done = Object.keys(round.placed).length === round.tray.length;
  return 'right';
}

export function flipCard(round, index) {
  if (round.done || round.open.length === 2 || round.open.includes(index) || round.matched.includes(round.cards[index])) return;
  round.open.push(index);
  if (round.open.length < 2) return 'open';
  round.tries += 1;
  const [first, second] = round.open.map(position => round.cards[position]);
  if (first !== second) return 'wrong';
  round.matched.push(first);
  round.open = [];
  round.done = round.matched.length === habits.length;
  return 'right';
}

export function roundStars(round) {
  const score = round.level === 6 ? round.tries - habits.length : round.mistakes;
  const [top, middle] = round.level === 6 ? [3, 7] : [1, 3];
  return levelStars[score <= top ? 0 : score <= middle ? 1 : 2];
}

// Only the best result of a level counts, so replaying cannot pile up stars.
export function finishLevel(state, round) {
  if (!round.done || !isUnlocked(state, round.level)) return 0;
  const reward = roundStars(round);
  state.levels = { ...state.levels, [round.level]: Math.max(reward, state.levels?.[round.level] ?? 0) };
  return reward;
}

export function isUnlocked(state, level) {
  return level === adventureLevels[0] || Boolean(state.levels?.[level - 1]);
}

export function restoreLevels(raw) {
  const levels = {};
  for (const level of adventureLevels) {
    if (!levelStars.includes(raw?.[level])) break;
    levels[level] = raw[level];
  }
  return Object.keys(levels).length ? levels : undefined;
}
