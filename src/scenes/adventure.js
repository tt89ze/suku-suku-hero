import { heroSvg } from '../characters/avatar.js';
import { heroHandSvg } from '../characters/hero-hand.js';
import { button, sceneHeading } from '../components/game-ui.js';
import { adventureLevels, mapIcons, plateSections } from '../data/adventure.js';
import { foodById } from '../data/breakfast-foods.js';
import { breakfastRules } from '../data/breakfast-rules.js';
import { junkCount, plumpness } from '../systems/breakfast.js';
import { quizMode, quizStats } from '../systems/quiz.js';
import { createRound, finishLevel, flipCard, isUnlocked, placeFood, sortItem } from '../systems/adventure.js';
import { beginJourney } from '../systems/journey.js';
import { starBalance } from '../systems/pe.js';
import { SCENE } from './navigation.js';
import { playLevelIntro } from './level-intro.js';
import { playLevelStory } from './level-story.js';
import { narrate, stopNarration } from '../systems/narration.js';
import { mapArt, mapSize, mapStops } from './map-art.js';
import { picture } from './breakfast-view.js';

const habitArt = import.meta.glob('../art/classroom/*.svg', { eager: true, query: '?no-inline', import: 'default' });
const levelScenes = { 4: SCENE.MARKET, 5: SCENE.PLATE, 6: SCENE.MEMORY };

export function installAdventure({ navigation, state, persist, stage, assets, audio, speak, text, openLevel }) {
  let announced = 0;
  const effect = name => audio.effect(name, state.audio);
  const openMap = () => navigation.go(SCENE.MAP, { data: {} });

  function heroCard(t) {
    const meal = state.breakfast?.last;
    const meters = [
      [t.food, Math.max(0, (meal?.rating ?? 0) / 3 - junkCount(meal?.bites) / 10)],
      [t.move, Math.min(1, (state.pe?.last?.jumps ?? 0) / 10)],
      [t.brain, state.quiz ? quizStats(state.quiz).correct / 5 : 0],
    ];
    const strong = meters[0][1] >= 0.6 && meters[1][1] >= 0.5;
    return `<section class="hero-card${strong ? ' strong' : ''}">
      <div class="hero-card-art">${heroSvg(state.hero, { plump: plumpness(meal?.bites) })}</div>
      <div class="hero-card-info"><h2>${t.hero}</h2>
        ${meters.map(([name, value]) => `<label>${name}<meter min="0" max="1" value="${value}"></meter></label>`).join('')}
        <p>${strong ? t.strong : t.growing}</p></div></section>`;
  }

  // Which of the six levels are finished today, and which one is open now.
  function progress() {
    const id = state.journey?.id;
    const meal = state.breakfast?.last;
    const pe = Boolean(state.pe?.last && state.pe.journey === id);
    const quiz = pe || Boolean(state.quiz && state.quiz.mealId === id && quizMode(state.quiz) === 'summary');
    const breakfast = quiz || Boolean(!state.breakfast?.active && meal?.id === id &&
      junkCount(meal.bites) < breakfastRules.junkLimit);
    const done = [breakfast, quiz, pe, ...adventureLevels.map(level => Boolean(state.levels?.[level]))];
    const next = done.indexOf(false) + 1;
    return { done, next };
  }

  function mapPanel(labels, data) {
    const t = labels.adventure;
    const today = progress();
    const finished = today.next === 0;
    if (data.unlock === undefined) {
      data.unlock = today.next > 1 && today.next !== announced ? today.next : 0;
      announced = today.next;
    }
    return `<div class="adventure-board">
      <div class="adventure-top">${sceneHeading(t.map)}<span class="adventure-score">⭐ ${starBalance(state)}</span></div>
      <div data-caption-slot></div>
      ${finished ? `<p class="adventure-banner">🏆 ${t.allDone}</p>` : ''}
      ${heroCard(t)}
      <div class="road-map">${mapArt('wide')}${mapArt('tall')}
      <ol class="road">${t.names.map((name, i) => {
        const level = i + 1;
        const done = today.done[i];
        const open = level === today.next || done;
        const current = level === today.next;
        const status = done ? t.done : open ? t.play : t.locked;
        // Each stop sits on the road in both the wide and the tall picture.
        const place = ['wide', 'tall'].map(shape => `--${shape}-x:${mapStops[shape][i][0] / mapSize[shape][0] * 100}%;--${shape}-y:${mapStops[shape][i][1] / mapSize[shape][1] * 100}%`).join(';');
        return `<li class="${done ? 'done' : open ? 'open' : 'locked'}${current ? ' current' : ''}${data.unlock === level ? ' unlocking' : ''}" style="${place}">
          ${current ? `<span class="road-hero" aria-hidden="true">${heroSvg(state.hero, { plump: plumpness(state.breakfast?.last?.bites) })}</span>` : ''}
          <button type="button" data-adventure-level="${level}" aria-label="${t.level(level)} ${name} · ${status}"${open ? '' : ' disabled'}>
            <span class="stop-icon stop-${level}" aria-hidden="true">${done ? '⭐' : open ? mapIcons[i] : '🔒'}</span><b aria-hidden="true">${level}</b>
          </button><strong>${name}</strong></li>`;
      }).join('')}</ol></div>
      <div class="adventure-actions">
        ${button({ action: 'adventure-room', label: t.room })}
        ${button({ action: 'adventure-restart', label: t.restart, variant: finished ? 'primary' : '' })}
      </div></div>`;
  }

  function play(t, round, locale) {
    if (round.level === 4) {
      const { id } = round.items[round.index];
      return `<p class="adventure-count">${t.basket(round.index + 1)} · ${t.mistakes(round.mistakes)}</p>
        <div class="market-item" data-item="${id}">${picture(id, assets)}<strong>${foodById[id].name[locale]}</strong></div>
        <div class="market-choices">
          <button type="button" class="market-yes" data-everyday="true">🥦 ${t.everyday}</button>
          <button type="button" class="market-no" data-everyday="false">🍭 ${t.sometimes}</button>
        </div>`;
    }
    if (round.level === 5) {
      return `<p class="adventure-count">${t.mistakes(round.mistakes)}</p>
        <div class="plate-board">${plateSections.map(section => `<button type="button" class="plate-part ${section}" data-section="${section}">
          <strong>${t.sections[section]}</strong>
          <span>${round.tray.filter(id => round.placed[id] === section).map(id => picture(id, assets, foodById[id].name[locale])).join('')}</span>
        </button>`).join('')}</div>
        <div class="plate-tray">${round.tray.filter(id => !round.placed[id]).map(id =>
          `<button type="button" data-tray="${id}" aria-pressed="${round.selected === id}">${picture(id, assets)}<span>${foodById[id].name[locale]}</span></button>`).join('')}</div>`;
    }
    return `<p class="adventure-count">${t.tries(round.tries)}</p>
      <div class="memory">${round.cards.map((id, index) => {
        const matched = round.matched.includes(id);
        const shown = matched || round.open.includes(index);
        return `<button type="button" class="${matched ? 'matched' : shown ? 'shown' : ''}" data-card="${index}" aria-label="${shown ? t.habits[id] : index + 1}">
          ${shown ? `<img src="${habitArt[`../art/classroom/${id}.svg`]}" alt=""><span>${t.habits[id]}</span>` : '<b aria-hidden="true">?</b>'}</button>`;
      }).join('')}</div>`;
  }

  function levelPanel(labels, data) {
    const t = labels.adventure;
    const { round, hero } = data;
    const title = t.names[round.level - 1];
    const body = round.done
      ? `<div class="adventure-result"><p>🎉 ${t.result}</p><strong>⭐ ${t.earned(data.reward)}</strong>
          <div class="adventure-actions">
            ${button({ action: 'adventure-again', label: t.again })}
            ${button({ action: 'adventure-map', label: t.back, variant: 'primary', trailing: 'arrow' })}
          </div></div>`
      : play(t, round, labels.locale);
    return `<div class="adventure-board${data.flash ? ` flash-${data.flash}` : ''}">
      <div class="adventure-top">${sceneHeading(`${t.level(round.level)} · ${title}`)}
        ${button({ action: 'adventure-map', label: t.map })}</div>
      <div data-caption-slot></div>
      ${body}
      <p class="adventure-feedback" role="status">${data.flash ? t[data.flash] : ''}</p>
      <div class="adventure-hands" aria-hidden="true"><div>${heroHandSvg(hero)}</div><div>${heroHandSvg(hero)}</div></div>
    </div>`;
  }

  function enterLevel({ data, signal }) {
    let flashTimer;
    let flipTimer;
    let dragged;
    signal.addEventListener('abort', () => { clearTimeout(flashTimer); clearTimeout(flipTimer); }, { once: true });

    function react(outcome) {
      if (!outcome) return;
      const round = data.round;
      if (outcome === 'open') effect('tap');
      else {
        data.flash = outcome;
        effect(outcome === 'right' ? 'quiz-correct' : 'quiz-wrong');
        clearTimeout(flashTimer);
        flashTimer = setTimeout(() => { data.flash = null; navigation.refresh(); }, 900);
      }
      if (round.done) {
        data.reward = finishLevel(state, round);
        persist();
        effect('quiz-celebrate');
      }
      navigation.refresh();
    }

    function place(id, section) {
      react(placeFood(data.round, id, section));
    }

    stage.addEventListener('click', event => {
      const target = event.target.closest('button');
      if (!target) return;
      const { everyday, section, tray, card, action } = target.dataset;
      if (action === 'adventure-map') openMap();
      else if (action === 'adventure-again') {
        data.round = createRound(data.round.level);
        data.flash = null;
        navigation.refresh();
      } else if (everyday) react(sortItem(data.round, everyday === 'true'));
      else if (tray) {
        data.round.selected = tray;
        effect('tap');
        navigation.refresh();
      } else if (section && data.round.selected) place(data.round.selected, section);
      else if (card !== undefined) {
        const outcome = flipCard(data.round, Number(card));
        react(outcome);
        if (outcome === 'wrong') flipTimer = setTimeout(() => { data.round.open = []; navigation.refresh(); }, 1100);
      }
    }, { signal });

    // Drag a food onto the plate with a finger or mouse; tapping still works.
    stage.addEventListener('pointerdown', event => {
      dragged = event.target.closest('[data-tray]')?.dataset.tray;
      if (dragged) event.target.releasePointerCapture?.(event.pointerId);
    }, { signal });
    stage.addEventListener('pointerup', event => {
      const section = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-section]')?.dataset.section;
      if (dragged && section) place(dragged, section);
      dragged = undefined;
    }, { signal });
  }

  navigation.register(SCENE.MAP, {
    layout: 'adventure', track: 'reward', instruction: labels => labels.adventure.mapLine,
    render: mapPanel,
    enter({ data, signal }) {
      if (data.unlock) effect('quiz-celebrate');
      stage.addEventListener('click', event => {
        const target = event.target.closest('button');
        if (!target) return;
        const level = Number(target.dataset.adventureLevel);
        const playable = (level >= 1 && level <= 3) || (levelScenes[level] && isUnlocked(state, level));
        if (playable) {
          // A friend or family member invites the child first; the level starts on "Let's go".
          playLevelStory(level, text().adventure, {
            onSpeak: line => narrate(line, state.language, state.audio.narration),
            onGo: () => {
              stopNarration();
              if (level <= 3) openLevel(level, progress().done[level - 1]);
              else navigation.go(levelScenes[level], { data: { hero: { ...state.hero }, round: createRound(level) } });
              playLevelIntro(level, `${text().adventure.level(level)} · ${text().adventure.names[level - 1]}`);
            },
          });
        } else if (target.dataset.action === 'adventure-room') {
          navigation.go(SCENE.REWARD_ROOM, { data: {} });
        } else if (target.dataset.action === 'adventure-restart' &&
          beginJourney(state, persist, undefined, { morningScene: SCENE.TABLE })) {
          navigation.go(SCENE.TABLE, { data: { hero: { ...state.hero } } });
        }
      }, { signal });
    },
  });

  for (const [level, id] of Object.entries(levelScenes)) {
    navigation.register(id, {
      layout: 'adventure', track: Number(level) === 5 ? 'breakfast' : 'pe', assetScene: SCENE.BREAKFAST,
      instruction: labels => labels.adventure.intro[level],
      render: levelPanel,
      enter: enterLevel,
      assetsReady({ signal }) {
        if (!signal.aborted) navigation.refresh();
      },
    });
  }
}
