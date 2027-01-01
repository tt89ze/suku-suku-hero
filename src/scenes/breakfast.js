import { heroHandSvg } from '../characters/hero-hand.js';
import { foodById } from '../data/breakfast-foods.js';
import { breakfastRules } from '../data/breakfast-rules.js';
import { canEat, eat, finishBreakfast, hasRecoveryBite, mealStats, newMeal, pick } from '../systems/breakfast.js';
import { newJourneyId } from '../systems/journey.js';
import { starBalance } from '../systems/pe.js';
import { breakfastPanel, picture, resultsPanel } from './breakfast-view.js';
import { SCENE } from './navigation.js';

export function breakfastScene(meal) {
  const { streak } = mealStats(meal.bites);
  if (streak >= breakfastRules.lowAt) return SCENE.BREAKFAST_RECOVERY;
  if (streak >= breakfastRules.mumAt) return SCENE.BREAKFAST_REMINDER;
  return SCENE.BREAKFAST;
}

const mealScenes = [SCENE.BREAKFAST, SCENE.BREAKFAST_REMINDER, SCENE.BREAKFAST_RECOVERY];
const eventSounds = { mum: 'meal-mum', dad: 'meal-dad', low: 'meal-low', recovery: 'meal-recover' };
const suggestedGroup = { mum: 'vegetable', dad: 'fruit', low: 'vegetable' };
const emptyMeal = newMeal('');
const mealUi = data => data.ui ??= { group: 'grain', phase: 'idle' };

export function installBreakfast({ navigation, state, persist, stage, assets, audio, speak, openClassroom }) {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const effect = name => audio.effect(name, state.audio);
  const meal = () => {
    const active = state.breakfast?.active;
    return active && active.id === state.journey.id ? active : emptyMeal;
  };
  const receipt = () => state.breakfast.last;

  function refresh(focus) {
    navigation.refresh();
    if (focus) stage.querySelector(focus)?.focus({ preventScroll: true });
  }

  function complete(data) {
    const progress = finishBreakfast(state.breakfast, meal().id);
    if (progress === state.breakfast) return false;
    state.breakfast = progress;
    persist();
    return navigation.go(SCENE.BREAKFAST_RESULTS, { data: { hero: data.hero, reward: true } });
  }

  function setMeal(value) {
    state.breakfast.active = value;
    persist();
  }

  function startMeal() {
    if (meal() !== emptyMeal) return;
    const id = state.journey.id ??= newJourneyId();
    const progress = state.breakfast?.last?.id === id ? state.breakfast : { last: null, earnedStars: 0 };
    state.breakfast = { ...progress, active: newMeal(id) };
    persist();
  }

  function instruction(text, data) {
    const labels = text.breakfast;
    if (mealUi(data).notice === 'recovery') return labels.recovery;
    const { streak } = mealStats(meal().bites);
    if (hasRecoveryBite(meal())) return labels.recoveryChoice + ' ' + labels.gameEnergyNote;
    if (streak >= breakfastRules.lowAt) return labels.low + ' ' + labels.gameEnergyNote;
    if (streak >= breakfastRules.dadAt) return labels.dad;
    if (streak >= breakfastRules.mumAt) return labels.mum;
    return labels.choose;
  }

  function enterMeal({ data, signal }) {
    startMeal();
    const ui = mealUi(data);
    if (hasRecoveryBite(meal()) && !['vegetable', 'fruit'].includes(ui.group)) ui.group = 'vegetable';
    let timer;
    signal.addEventListener('abort', () => clearTimeout(timer), { once: true });

    function act(phase, item, source, finish) {
      const delay = motion.matches ? 80 : mealStats(meal().bites).streak >= breakfastRules.lowAt ? 650 : 430;
      const before = source.getBoundingClientRect();
      ui.phase = phase;
      refresh();
      if (!motion.matches) flyFood(stage, assets, data.hero, item, phase, before, delay, signal);
      timer = setTimeout(() => {
        ui.phase = 'idle';
        finish();
      }, delay);
    }

    stage.addEventListener('click', event => {
      const target = event.target.closest('button');
      if (!target) return;
      const { mealAction, foodId, foodGroup } = target.dataset;
      if (mealAction === 'full') {
        delete target.dataset.actionCue;
        if (ui.phase === 'idle' || ui.phase === 'celebrating') complete(data);
        else ui.finishAfter = true;
        return;
      }
      if (ui.phase !== 'idle') return;
      if (foodGroup) {
        ui.group = foodGroup;
        refresh(`[data-food-group="${foodGroup}"]`);
      } else if (foodId && canEat(meal(), foodId)) {
        const item = foodById[foodId];
        effect(item.group === 'drink' ? 'food-pick' : item.sound);
        act('picking', item, target, () => {
          setMeal(pick(meal(), item.id));
          effect('food-place');
          if (ui.finishAfter) complete(data);
          else refresh('[data-meal-action="eat"]');
        });
      } else if (mealAction === 'eat' && canEat(meal(), meal().pending)) {
        const item = foodById[meal().pending];
        const isDrink = item.group === 'drink';
        effect(isDrink ? item.sound : 'food-chew');
        act(isDrink ? 'drinking' : 'eating', item, target, () => {
          const previousNotice = ui.notice;
          const next = eat(meal());
          setMeal(next.meal);
          ui.notice = item.id === 'water' ? 'water' : next.event;
          ui.noticeAt = performance.now();
          if (suggestedGroup[next.event]) ui.group = suggestedGroup[next.event];
          const destination = breakfastScene(next.meal);
          const finished = ui.finishAfter ||
            (next.meal.bites.length >= breakfastRules.maxBites && !hasRecoveryBite(next.meal));
          if (finished) {
            if (next.event !== 'recovery') {
              complete(data);
              return;
            }
            effect(eventSounds.recovery);
            ui.phase = 'celebrating';
            refresh();
            speak({ cue: ui.noticeAt });
            timer = setTimeout(() => complete(data), 5000);
            return;
          }
          const moved = navigation.go(destination, { data });
          if (!moved) {
            refresh(`[data-food-group="${ui.group}"]`);
            if (next.event || previousNotice === 'recovery') speak({ cue: ui.noticeAt });
          }
          if (next.event) effect(eventSounds[next.event]);
        });
      }
    }, { signal });
  }

  for (const id of mealScenes) {
    navigation.register(id, {
      layout: 'breakfast', track: 'breakfast', background: 'dining-room', assetScene: SCENE.BREAKFAST, instruction,
      render: (text, data) => breakfastPanel(text, meal(), mealUi(data), data.hero, assets),
      enter: enterMeal,
      assetsReady({ signal }) {
        if (!signal.aborted && mealUi(navigation.current.data).phase === 'idle') navigation.refresh();
      },
    });
  }

  navigation.register(SCENE.BREAKFAST_RESULTS, {
    layout: 'breakfast-result', track: 'breakfast', background: 'dining-room', assetScene: SCENE.BREAKFAST,
    instruction: text => text.breakfast.feedback[receipt().rating], inlineCaption: true,
    render: (text, data) => resultsPanel(text, receipt(), starBalance(state), mealUi(data), assets, data.hero),
    assetsReady() { navigation.refresh(); },
    enter({ data, signal }) {
      if (data.reward) effect('meal-stars');
      stage.addEventListener('click', event => {
        const action = event.target.closest('button')?.dataset.action;
        if (action === 'meal-review') {
          mealUi(data).review = !mealUi(data).review;
          refresh('[data-action="meal-review"]');
        }
        if (action === 'meal-retry') {
          state.breakfast = { last: null, earnedStars: 0, active: newMeal(state.journey.id) };
          persist();
          navigation.go(SCENE.BREAKFAST, { data: { hero: { ...data.hero } } });
        }
        if (action === 'meal-school') {
          openClassroom({ hero: { ...data.hero }, breakfast: receipt() });
        }
      }, { signal });
    },
  });

  return function resume() {
    if (!state.breakfast) return false;
    const data = { hero: { ...state.hero } };
    if (state.breakfast.active) {
      const active = meal();
      if (active.bites.length >= breakfastRules.maxBites && !hasRecoveryBite(active)) return complete(data);
      if (breakfastScene(active) === SCENE.BREAKFAST_RECOVERY) mealUi(data).group = 'vegetable';
      return navigation.go(breakfastScene(active), { data });
    }
    return navigation.go(SCENE.BREAKFAST_RESULTS, { data });
  };
}

function flyFood(stage, assets, hero, item, phase, source, duration, signal) {
  const plate = stage.querySelector('.eat-plate').getBoundingClientRect();
  // First person: food travels to the player's mouth, just below the screen.
  const mouth = { x: innerWidth / 2, y: innerHeight + 30, width: 0, height: 0 };
  const point = (rect, opacity = 1) => ({
    transform: `translate(${rect.x + rect.width / 2 - 41}px, ${rect.y + rect.height / 2 - 29}px) rotate(-18deg)`,
    opacity,
  });
  const flight = document.createElement('div');
  flight.className = 'food-flight';
  flight.setAttribute('aria-hidden', 'true');
  flight.innerHTML = heroHandSvg(hero) + picture(item.illustration, assets);
  stage.append(flight);
  const outside = { x: plate.x + plate.width / 2, y: plate.bottom + 40, width: 0, height: 0 };
  const frames = phase === 'picking' ? [point(outside, 0), { ...point(source), offset: 0.46 }, point(plate)]
    : [point(source), { ...point(mouth), offset: 0.64 }, point(mouth, 0)];
  const animation = flight.animate(frames, { duration, easing: 'ease-in-out' });
  const remove = () => {
    flight.remove();
    signal.removeEventListener('abort', remove);
  };
  animation.onfinish = remove;
  signal.addEventListener('abort', remove, { once: true });
}
