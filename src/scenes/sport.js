import { heroHandSvg } from '../characters/hero-hand.js';
import { button, sceneHeading } from '../components/game-ui.js';
import { createShootout, finishSport, initialPeEnergy, shoot, zoneFor } from '../systems/pe.js';
import { SCENE } from './navigation.js';

const art = {
  football: { ball: '⚽', target: '🥅', guard: '🧤' },
  basketball: { ball: '🏀', target: '🧺', guard: '✨' },
};

export function installSport({ navigation, state, persist, stage, audio, text }) {
  const effect = name => audio.effect(name, state.audio);

  function render(labels, data) {
    const t = labels.sport;
    const game = data.game;
    const picture = art[data.sport];
    const zone = zoneFor(data.sport, game.shots);
    return `<div class="adventure-board${data.flash ? ` flash-${data.flash}` : ''}">
      <div class="adventure-top">${sceneHeading(t.names[data.sport])}
        ${button({ action: 'sport-back', label: t.back })}</div>
      <div data-caption-slot></div>
      <p class="adventure-count">${t.score(game.hits, game.shots)} · ⚡ ${game.energy}</p>
      <div class="pitch ${data.sport}">
        <span class="pitch-target">${picture.target}</span>
        <span class="pitch-ball${data.flash ? ` ${data.flash}` : ''}">${picture.ball}</span>
      </div>
      <div class="aim"><i style="left:${zone[0] * 100}%;width:${(zone[1] - zone[0]) * 100}%">${picture.guard}</i><b></b></div>
      ${game.done
        ? `<div class="adventure-result"><p>🎉 ${game.energy === 100 ? t.full : t.finished}</p>
            ${button({ action: 'sport-done', label: t.results, variant: 'primary', trailing: 'arrow' })}</div>`
        : `<button type="button" class="sport-shoot" data-action="sport-shoot">${picture.ball} ${t.action[data.sport]}</button>`}
      <p class="adventure-feedback" role="status">${data.flash ? t[data.flash] : ''}</p>
      <div class="adventure-hands" aria-hidden="true"><div>${heroHandSvg(data.hero)}</div><div>${heroHandSvg(data.hero)}</div></div>
    </div>`;
  }

  function enter({ data, signal }) {
    let frame;
    let timer;
    let position = 0;
    const move = now => {
      // A slow back-and-forth sweep that young children can follow.
      const phase = (now / 2200) % 2;
      position = phase < 1 ? phase : 2 - phase;
      const marker = stage.querySelector('.aim b');
      if (marker) marker.style.left = position * 100 + '%';
      frame = requestAnimationFrame(move);
    };
    frame = requestAnimationFrame(move);
    signal.addEventListener('abort', () => { cancelAnimationFrame(frame); clearTimeout(timer); }, { once: true });

    stage.addEventListener('click', event => {
      const action = event.target.closest('button')?.dataset.action;
      if (action === 'sport-shoot' && !data.flash) {
        const outcome = shoot(data.game, data.sport, position);
        if (!outcome) return;
        data.flash = outcome;
        effect(outcome === 'right' ? 'quiz-correct' : 'quiz-wrong');
        if (data.game.done) {
          finishSport(state, data.sport, data.game, data.id);
          persist();
        }
        navigation.refresh();
        timer = setTimeout(() => { data.flash = null; navigation.refresh(); }, 900);
      } else if (action === 'sport-back' || action === 'sport-done') {
        navigation.go(SCENE.PE, { data: { hero: data.hero, mode: action === 'sport-done' ? 'result' : 'intro' } });
      }
    }, { signal });
  }

  navigation.register(SCENE.SPORT, {
    layout: 'adventure', track: 'pe',
    instruction: (labels, data) => labels.sport.intro[data.sport],
    render, enter,
  });

  return function open(sport, hero) {
    const id = `${sport}-${Date.now().toString(36)}`;
    return navigation.go(SCENE.SPORT, { data: { sport, hero, id, game: createShootout(initialPeEnergy(state.breakfast?.last)) } });
  };
}
