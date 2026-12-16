import { icon } from '../art/icons.js';
import { heroHandSvg } from '../characters/hero-hand.js';
import { button, sceneHeading } from '../components/game-ui.js';
import { SCENE } from './navigation.js';

const scenes = {
  [SCENE.WAKE_UP]: {
    background: 'bedroom', title: 'wakeTitle', prompt: 'wakePrompt', voice: 'wakeVoice',
  },
  [SCENE.MUM_CALLS]: {
    background: 'kitchen-doorway', title: 'mumTitle', prompt: 'mumPrompt', voice: 'mumVoice',
  },
  [SCENE.TABLE]: {
    background: 'dining-room', title: 'tableTitle', prompt: 'tablePrompt', voice: 'tableVoice',
  },
};

export function installMorningScenes({ stage, overlay, navigation, audio, speak, settings }) {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const effect = name => audio.effect(name, settings());
  const go = (id, data) => navigation.go(id, { data: { hero: { ...data.hero } } });

  for (const [id, definition] of Object.entries(scenes)) {
    const instruction = (text, data) => {
      if (id === SCENE.WAKE_UP) return text.wakeVoice + ' ' + text.wakePrompt;
      return data?.step === 'arrived' ? text.tableArrivedPrompt : text[definition.voice];
    };
    navigation.register(id, {
      layout: 'morning',
      track: 'morning',
      background: definition.background,
      instruction,
      inlineCaption: id !== SCENE.MUM_CALLS,
      onNarrate(data) {
        if (id === SCENE.MUM_CALLS) data.spokenAt = performance.now();
      },
      render: (text, data) => morningPanel(id, definition, text, data, instruction(text, data)),
      renderArt: (text, data) => morningOverlay(id, text, data),
      soundChanged(data) {
        if (id === SCENE.WAKE_UP && data.step === 'idle' && settings().sound) effect('alarm');
      },
      enter({ data, signal }) {
        data.step = 'idle';
        if (id === SCENE.TABLE) {
          let idle = setTimeout(guide, 6000);
          function guide() {
            if (data.step !== 'idle') return;
            if (stage.closest('#app')?.querySelector('dialog[open]')) {
              idle = setTimeout(guide, 500);
              return;
            }
            overlay.dataset.hint = 'true';
            speak({ cue: 'table-hint' });
          }
          signal.addEventListener('abort', () => {
            clearTimeout(idle);
            delete overlay.dataset.hint;
          }, { once: true });
        }
        if (id === SCENE.WAKE_UP) {
          effect('morning-birds');
          effect('alarm');
        } else {
          effect('morning-chime');
          if (id === SCENE.MUM_CALLS) {
            effect('footsteps');
            effect('kitchen-clink');
          }
        }

        function move(step, target, sound, duration, complete) {
          if (data.step !== 'idle') return;
          data.step = step;
          overlay.dataset.step = step;
          target.setAttribute('aria-disabled', 'true');
          delete target.dataset.actionCue;
          audio.stopEffects();
          effect(sound);
          const timer = setTimeout(complete, motion.matches ? 120 : duration);
          signal.addEventListener('abort', () => clearTimeout(timer), { once: true });
        }

        stage.addEventListener('click', event => {
          const target = event.target.closest('[data-morning-action]');
          switch (target?.dataset.morningAction) {
            case 'skip':
              go(SCENE.TABLE, data);
              break;
            case 'alarm':
              move('awake', target, 'wake-chime', 660, () => go(SCENE.MUM_CALLS, data));
              break;
            case 'walk':
              move('walking', target, 'footsteps', 580, () => go(SCENE.TABLE, data));
              break;
            case 'table':
              move('arriving', target, 'wake-chime', 380, () => {
                if (!go(SCENE.BREAKFAST, data)) {
                  data.step = 'arrived';
                  navigation.refresh();
                  stage.querySelector('[data-action=home]').focus();
                }
              });
              break;
          }
        }, { signal });
      },
    });
  }
}

function morningPanel(id, definition, text, data, instruction) {
  const arrived = data.step === 'arrived';
  return `<div class="morning-heading">
    ${sceneHeading(arrived ? text.tableArrived : text[definition.title])}
    <p class="intro">${id === SCENE.MUM_CALLS ? text[definition.prompt] : instruction}</p>
  </div>
  <div class="morning-actions">
    ${id !== SCENE.TABLE ? `<button class="quiet" data-morning-action="skip">${text.skipIntro}</button>` : ''}
    ${arrived ? button({ action: 'home', label: text.backToTitle, variant: 'primary', symbol: 'back' }) : ''}
  </div>`;
}

function morningOverlay(id, text, data) {
  if (id === SCENE.WAKE_UP) {
    return `<div class="morning-hand" aria-hidden="true">${heroHandSvg(data.hero)}</div>
      <button class="morning-target alarm-target" data-morning-action="alarm" aria-label="${text.stopAlarm}"
      ${data.step === 'awake' ? 'aria-disabled="true"' : ''}>
        ${icon('alarm')}${icon('check')}</button>`;
  }
  if (id === SCENE.MUM_CALLS) {
    return `<div class="morning-hand hallway-hand" aria-hidden="true">${heroHandSvg(data.hero)}</div>
      <div class="morning-hand second-hand" aria-hidden="true">${heroHandSvg(data.hero)}</div>
      <button class="primary cue-button walk-target" data-morning-action="walk"${data.step === 'walking' ? ' aria-disabled="true"' : ' data-action-cue'}>
        <span class="cue-button-icon">${icon('arrow')}</span>${text.walkKitchen}
      </button>`;
  }
  if (data.step === 'arrived') {
    return `<div class="morning-target table-target" aria-hidden="true">${icon('check')}</div>`;
  }
  return `<div class="morning-hand table-hand" aria-hidden="true">${heroHandSvg(data.hero)}</div>
    <div class="morning-hand second-hand" aria-hidden="true">${heroHandSvg(data.hero)}</div>
    <button class="morning-target table-target" data-morning-action="table" aria-label="${text.tapTable}"
    ${data.step === 'arriving' ? 'aria-disabled="true"' : ''}>${icon('arrow')}${icon('check')}</button>`;
}
