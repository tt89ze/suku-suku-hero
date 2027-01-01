import { peRules as rules } from '../data/pe-rules.js';
import { advancePe, createPeSession, finishPe, initialPeEnergy, jumpPe, missPe, pausePe, peFrame, peJourney } from '../systems/pe.js';
import { paintPe, peInstruction, peOverlay, pePanel } from './pe-view.js';
import { SCENE } from './navigation.js';

const sessionId = () => Array.from(crypto.getRandomValues(new Uint32Array(4)), value => value.toString(16).padStart(8, '0')).join('');

export function installPe({ navigation, state, persist, stage, assets, audio, speak, stopSpeech, text, openSport }) {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const effect = name => audio.effect('pe-' + name, state.audio);

  function modeForSave() {
    if (state.pe?.active) return { mode: 'playing', session: state.pe.active };
    if (state.pe?.last) return { mode: 'result' };
    return { mode: 'intro' };
  }

  function enter({ data, signal }) {
    const journey = peJourney(state);
    if (!state.pe && journey) {
      state.pe = { journey, active: null, last: null, earnedStars: 0, bonusAwarded: false };
      persist();
    }
    if (data.mode === 'intro') effect('outside');

    let request;
    let lastTime = performance.now();
    let lastSave = data.session?.elapsed ?? 0;
    let lastSecond;
    let previousFrame;
    let lastViewport = [innerWidth, innerHeight];

    const paint = () => paintPe(stage, data, text().pe);
    function refresh(action) {
      navigation.refresh();
      paint();
      if (action) stage.querySelector(`[data-action="${action}"]`)?.focus({ preventScroll: true });
    }

    function checkpoint() {
      if (data.session && state.pe?.active === data.session) {
        lastSave = data.session.elapsed;
        persist();
      }
    }

    function finish() {
      const session = data.session;
      if (session.practice) {
        data.mode = 'practiceDone';
        data.session = undefined;
        data.visual = undefined;
        refresh('pe-start');
        speak();
        return;
      }
      if (!finishPe(state, session.id)) return;
      persist();
      data.mode = 'result';
      data.session = undefined;
      data.visual = undefined;
      stage.classList.remove('pe-missed');
      audio.stopEffects();
      effect('reward');
      refresh('pe-room');
      speak();
    }

    function step(now, sounds = true) {
      const session = data.session;
      if (!session || session.paused) return;
      advancePe(session, Math.max(0, now - lastTime));
      lastTime = Math.max(now, lastTime);
      const frame = peFrame(session);
      if (frame.finished) {
        finish();
        return;
      }

      if (sounds) {
        const second = Math.ceil(frame.countdown / 1000);
        if (second !== lastSecond) {
          if (second || lastSecond) effect(second ? 'count' : 'go');
          lastSecond = second;
        }
        if (previousFrame && frame.ready) {
          const crossedGround = previousFrame.cycle === frame.cycle && previousFrame.phase < rules.ground && frame.phase >= rules.ground;
          if (crossedGround) effect('whoosh');
          if (previousFrame.cycle < frame.cycle && session.lastCycle !== previousFrame.cycle) {
            missPe(session);
            data.feedback = { kind: 'missedCycle', at: session.elapsed };
            audio.effect('quiz-wrong', state.audio);
          }
        }
        const feedback = data.feedback;
        if (feedback?.kind === 'success' && !feedback.landed && session.elapsed - feedback.at >= rules.jumpDuration) {
          feedback.landed = true;
          effect('land');
        }
      }
      previousFrame = frame;
      const feedback = data.feedback;
      const motionTime = feedback ? session.elapsed - feedback.at : Infinity;
      const lift = !motion.matches && feedback?.kind === 'success' && motionTime < rules.jumpDuration
        ? Math.sin(motionTime / rules.jumpDuration * Math.PI) * .95
        : !motion.matches && feedback?.kind === 'miss' && motionTime < rules.missDuration
          ? Math.sin(motionTime / rules.missDuration * Math.PI) * .17 : 0;
      data.visual = { phase: frame.phase, cue: frame.available, lift };
      if (session.elapsed - lastSave >= rules.checkpoint) checkpoint();
    }

    function loop() {
      request = undefined;
      if (document.hidden) {
        interrupt({ sample: false });
        return;
      }
      step(performance.now());
      paint();
      if (data.session && !data.session.paused) request = requestAnimationFrame(loop);
    }

    function interrupt({ redraw = true, manual = false, sample = true } = {}) {
      if (!data.session || data.session.paused) return;
      if (sample) step(performance.now(), false);
      if (!data.session) return;
      pausePe(data.session);
      if (data.visual) data.visual.cue = false;
      cancelAnimationFrame(request);
      request = undefined;
      stopSpeech();
      audio.stopEffects();
      if (manual) effect('pause');
      checkpoint();
      if (redraw) refresh(manual ? 'pe-resume' : undefined);
      if (manual) speak();
    }
    data.interrupt = interrupt;

    function start(practice) {
      if (data.session || (!practice && !state.pe)) return;
      data.mode = practice ? 'practice' : 'playing';
      data.feedback = undefined;
      data.session = createPeSession(sessionId(), initialPeEnergy(state.breakfast?.last), practice);
      if (!practice) state.pe.active = data.session;
      lastTime = performance.now();
      lastSave = 0;
      lastSecond = undefined;
      previousFrame = undefined;
      stopSpeech();
      audio.stopEffects();
      if (practice) effect('go');
      checkpoint();
      step(lastTime);
      refresh('pe-jump');
      speak();
      request = requestAnimationFrame(loop);
    }

    function jump() {
      if (!data.session || document.hidden) return;
      step(performance.now());
      if (!data.session) return;
      const outcome = jumpPe(data.session);
      if (!outcome) return;
      data.feedback = { kind: outcome, at: data.session.elapsed };
      if (outcome === 'miss') audio.effect('quiz-wrong', state.audio);
      else effect('jump');
      checkpoint();
      step(performance.now(), false);
      paint();
    }

    stage.addEventListener('click', event => {
      switch (event.target.closest('button')?.dataset.action) {
        case 'pe-practice': start(true); break;
        case 'pe-start': start(false); break;
        case 'pe-jump': jump(); break;
        case 'pe-football': openSport('football', { ...data.hero }); break;
        case 'pe-basketball': openSport('basketball', { ...data.hero }); break;
        case 'pe-pause': interrupt({ manual: true }); break;
        case 'pe-resume':
          if (!data.session?.paused || document.hidden) break;
          lastTime = performance.now();
          data.session.paused = false;
          stopSpeech();
          audio.stopEffects();
          effect('resume');
          step(lastTime, false);
          checkpoint();
          refresh('pe-jump');
          speak();
          request = requestAnimationFrame(loop);
          break;
        case 'pe-replay':
          data.mode = 'intro';
          data.waiting = false;
          refresh('pe-start');
          speak();
          break;
        case 'pe-room':
          if (!navigation.go(SCENE.MAP, { data: {} })) {
            data.waiting = true;
            refresh('pe-room');
            speak();
          }
          break;
      }
    }, { signal });

    // Looking around: the view follows the mouse, or a finger dragged across the screen.
    window.addEventListener('pointermove', event => {
      if (motion.matches) return;
      stage.style.setProperty('--look-x', (event.clientX / innerWidth).toFixed(3));
      stage.style.setProperty('--look-y', (event.clientY / innerHeight).toFixed(3));
    }, { signal });
    window.addEventListener('keydown', event => {
      if (!data.session || data.session.paused || event.code !== 'Space' || event.ctrlKey || event.metaKey ||
        event.altKey || event.shiftKey || event.isComposing || !(event.target instanceof Element) ||
        event.target.closest('input,select,textarea,[contenteditable],dialog,a,button:not([data-action="pe-jump"])')) return;
      event.preventDefault();
      if (!event.repeat) jump();
    }, { signal });
    document.addEventListener('visibilitychange', () => { if (document.hidden) interrupt(); }, { signal });
    window.addEventListener('blur', () => interrupt(), { signal });
    window.addEventListener('pagehide', () => interrupt({ redraw: false }), { signal });
    screen.orientation?.addEventListener('change', () => interrupt(), { signal });
    window.addEventListener('resize', () => {
      const size = [innerWidth, innerHeight];
      if (size.some((value, index) => Math.abs(value - lastViewport[index]) >= 80)) interrupt();
      lastViewport = size;
    }, { signal });

    signal.addEventListener('abort', () => {
      stage.classList.remove('pe-missed');
      stage.style.removeProperty('--look-x');
      stage.style.removeProperty('--look-y');
      cancelAnimationFrame(request);
      // The last rendered sample is already the last active time observed in this scene.
      pausePe(data.session);
      checkpoint();
      delete data.interrupt;
    }, { once: true });
    if (data.session) {
      const frame = peFrame(data.session);
      data.visual = { phase: frame.phase, cue: false, lift: 0 };
    }
    paint();
  }

  navigation.register(SCENE.PE, {
    inlineCaption: true,
    layout: 'pe', track: 'pe', background: 'pe-playground',
    instruction: (locale, data) => peInstruction(locale, data, state.pe?.last),
    render: (labels, data) => pePanel(labels, data, state),
    renderArt: (_labels, data) => peOverlay(data, assets),
    assetsReady({ data }) {
      navigation.refresh();
      if (data.session && !data.session.paused) stage.querySelector('[data-action="pe-jump"]')?.focus({ preventScroll: true });
    },
    interrupt: data => data.interrupt?.({ redraw: false }),
    repaint: data => paintPe(stage, data, text().pe),
    enter,
  });

  const open = hero => navigation.go(SCENE.PE, { data: { hero, ...modeForSave() } });
  return { open, resume: () => Boolean(state.pe && open({ ...state.hero })) };
}
