import { sceneHeading, button } from '../components/game-ui.js';
import { heroHandSvg } from '../characters/hero-hand.js';
import { createShootout, finishSport, initialPeEnergy, judgeShot, scoreShot } from '../systems/pe.js';
import { courtSvg, ballStart, keeperX, hoopX } from './sport-art.js';
import { SCENE } from './navigation.js';

const flightTime = 800;
const afterTime = 700;
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

// Where the ball is during the flight (t from 0 to 1) from the start to the point aimed at.
const arcPoint = (aim, t) => ({
  x: ballStart.x + (aim.x - ballStart.x) * t,
  y: ballStart.y + (aim.y - ballStart.y) * t - 130 * Math.sin(Math.PI * t),
});

export function installSport({ navigation, state, persist, stage, audio, text }) {
  const effect = name => audio.effect(name, state.audio);

  function render(labels, data) {
    const t = labels.sport;
    const game = data.game;
    return `<div class="adventure-board sport-board${data.flash ? ` flash-${data.flash === 'goal' ? 'right' : 'wrong'}` : ''}">
      <div class="adventure-top">${sceneHeading(t.names[data.sport])}
        ${button({ action: 'sport-back', label: t.back })}</div>
      <div data-caption-slot></div>
      <p class="adventure-count">${t.score(game.hits, game.shots)} · ⚡ ${game.energy}</p>
      <div class="court-wrap">
        ${courtSvg(data.sport, data)}
        ${data.flash ? `<p class="court-call ${data.flash}" role="status">${t[data.flash][data.sport]}</p>` : ''}
        ${game.done && !data.flash
          ? `<div class="adventure-result court-result"><p>🎉 ${game.energy === 100 ? t.full : t.finished}</p>
              ${button({ action: 'sport-done', label: t.results, variant: 'primary', trailing: 'arrow' })}</div>`
          : ''}
      </div>
      <div class="adventure-hands" aria-hidden="true"><div>${heroHandSvg(data.hero)}</div><div>${heroHandSvg(data.hero)}</div></div>
    </div>`;
  }

  function enter({ data, signal }) {
    let frame;
    let drag;
    const find = selector => stage.querySelector(selector);
    const targetAt = time => data.sport === 'football' ? keeperX(time, data.game.hits) : hoopX(time, data.game.hits);
    const moveTarget = x => stage.querySelectorAll(data.sport === 'football' ? '.keeper' : '.hoop')
      .forEach(node => node.setAttribute('transform', `translate(${x} 0)`));

    const point = event => {
      const svg = find('.court');
      return svg && new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.getScreenCTM().inverse());
    };
    const aimFrom = (from, to) => ({
      x: clamp(ballStart.x + (to.x - from.x) * 2.4, 40, 960),
      y: clamp(ballStart.y + (to.y - from.y) * 2.4, 40, 520),
    });
    const moveBall = (x, y, scale = 1, spin = 0) =>
      find('.court-ball')?.setAttribute('transform', `translate(${x} ${y}) scale(${scale}) rotate(${spin})`);
    const showAim = aim => {
      const line = find('.court-aim');
      if (!line) return;
      if (!aim) { line.setAttribute('d', ''); return; }
      // Only the first part of the path is shown, so aiming still takes some skill.
      line.setAttribute('d', 'M' + Array.from({ length: 13 }, (_, i) => {
        const p = arcPoint(aim, i / 20);
        return `${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
      }).join('L'));
    };

    function throwBall(aim) {
      if (data.flying || data.game.done) return;
      const target = targetAt(data.clock);
      const outcome = judgeShot(data.sport, aim, target);
      data.flying = { aim, outcome, target, at: data.clock };
      data.aim = null;
      showAim(null);
      effect('pe-whoosh');
    }

    function land() {
      const { outcome } = data.flying;
      data.flying.scored = true;
      scoreShot(data.game, outcome === 'goal');
      data.flash = outcome;
      effect(outcome === 'goal' ? 'quiz-celebrate' : 'quiz-wrong');
      if (data.game.done) {
        finishSport(state, data.sport, data.game, data.id);
        persist();
      }
      navigation.refresh();
    }

    function animate() {
      const shot = data.flying;
      const time = data.clock - shot.at;
      const { aim, outcome, target } = shot;
      // A refresh redraws the target, so it is put back where it was when the ball left.
      if (data.sport === 'basketball') moveTarget(target);
      if (time < flightTime) {
        const t = time / flightTime;
        const p = arcPoint(aim, t);
        moveBall(p.x, p.y, 1 - .45 * t, t * 540);
        if (data.sport === 'football' && outcome === 'saved') {
          find('.keeper')?.setAttribute('transform', `translate(${target + (aim.x - target) * t} 0) rotate(${(aim.x - target) * t * .4} 0 300)`);
        }
        return;
      }
      if (!shot.scored) land();
      const t = Math.min(1, (time - flightTime) / afterTime);
      const fall = t * t;
      if (data.sport === 'basketball') moveTarget(target);
      if (outcome === 'goal' && data.sport === 'basketball') moveBall(target, aim.y + (400 - aim.y) * Math.min(1, t * 1.4), .55, 540);
      else if (outcome === 'goal') moveBall(aim.x, aim.y + (340 - aim.y) * fall, .5, 540);
      else if (outcome === 'post') moveBall(aim.x + (aim.x < 500 ? -160 : 160) * t, aim.y + (500 - aim.y) * fall - 120 * Math.sin(Math.PI * t), .55 + .3 * t, 540 - t * 360);
      else moveBall(aim.x, aim.y + (480 - aim.y) * fall, .55, 540 + t * 180);
      find('.court-net')?.classList.toggle('shake', outcome === 'goal' && t < 1);
      if (t === 1) {
        data.flying = null;
        data.flash = null;
        navigation.refresh();
      }
    }

    let last = performance.now();
    function loop(now) {
      data.clock += Math.min(120, Math.max(0, now - last));
      last = now;
      if (data.flying) animate();
      // The target keeps moving between shots and holds still while the ball flies.
      if (!data.flying) {
        moveTarget(targetAt(data.clock));
        if (drag) moveBall(ballStart.x + clamp(drag.now.x - drag.from.x, -60, 60), ballStart.y + clamp(drag.now.y - drag.from.y, -60, 30), 1.08);
      }
      frame = requestAnimationFrame(loop);
    }
    frame = requestAnimationFrame(loop);
    signal.addEventListener('abort', () => {
      cancelAnimationFrame(frame);
      data.flying = null;
      data.flash = null;
    }, { once: true });

    stage.addEventListener('pointerdown', event => {
      if (data.flying || data.game.done || !event.target.closest('.court')) return;
      const at = point(event);
      // The ball, or anywhere near the bottom of the court, can be grabbed.
      if (!at || at.y < 400) return;
      event.preventDefault();
      drag = { from: at, now: at };
    }, { signal });
    window.addEventListener('pointermove', event => {
      if (!drag) return;
      drag.now = point(event) ?? drag.now;
      showAim(drag.now.y < drag.from.y - 20 ? aimFrom(drag.from, drag.now) : null);
    }, { signal });
    const release = cancel => {
      if (!drag) return;
      const { from, now } = drag;
      drag = undefined;
      showAim(null);
      if (!cancel && now.y < from.y - 20) throwBall(aimFrom(from, now));
      else moveBall(ballStart.x, ballStart.y);
    };
    window.addEventListener('pointerup', () => release(false), { signal });
    window.addEventListener('pointercancel', () => release(true), { signal });

    // Keyboard: arrow keys aim, Space throws.
    window.addEventListener('keydown', event => {
      const step = { ArrowLeft: [-30, 0], ArrowRight: [30, 0], ArrowUp: [0, -30], ArrowDown: [0, 30] }[event.key];
      if (data.flying || data.game.done || (!step && event.code !== 'Space') || event.target.closest?.('button,dialog,input,select')) return;
      event.preventDefault();
      data.aim ??= { x: 500, y: 240 };
      if (step) {
        data.aim = { x: clamp(data.aim.x + step[0], 40, 960), y: clamp(data.aim.y + step[1], 40, 520) };
        showAim(data.aim);
      } else if (!event.repeat) throwBall(data.aim);
    }, { signal });

    stage.addEventListener('click', event => {
      const action = event.target.closest('button')?.dataset.action;
      if (action === 'sport-back' || action === 'sport-done') {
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
    return navigation.go(SCENE.SPORT, { data: { sport, hero, id, clock: 0, game: createShootout(initialPeEnergy(state.breakfast?.last)) } });
  };
}
