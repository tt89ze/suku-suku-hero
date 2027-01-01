import { installDepth } from './systems/depth.js';
import { newMeal } from './systems/breakfast.js';
import './styles/game.css';
import './styles/morning.css';
import './styles/breakfast.css';
import './styles/classroom.css';
import './styles/pe.css';
import './styles/reward.css';
import './styles/storyboard.css';
import './styles/fullscreen.css';
import './styles/adventure.css';
import './styles/depth.css';
import mark from './art/mark.svg';
import { heroSvg } from './characters/avatar.js';
import { defaultHero, selectHeroType } from './characters/options.js';
import { button } from './components/game-ui.js';
import { settingsPanel } from './components/settings-panel.js';
import { createLoadingStatus } from './components/loading-status.js';
import { renderSceneCaption } from './components/scene-caption.js';
import { createSceneTransition } from './components/scene-transition.js';
import { messages } from './localization/index.js';
import { installAdventure } from './scenes/adventure.js';
import { choicePanel, creatorPanel } from './scenes/creator.js';
import { installBreakfast } from './scenes/breakfast.js';
import { installClassroom } from './scenes/classroom.js';
import { installPe } from './scenes/pe.js';
import { installSport } from './scenes/sport.js';
import { installRewardRoom } from './scenes/reward-room.js';
import { installMorningScenes } from './scenes/morning.js';
import { createSceneNavigator, SCENE } from './scenes/navigation.js';
import { titlePanel } from './scenes/title.js';
import { startArtwork } from './scenes/opening-artwork.js';
import { createAssetLoader } from './systems/assets.js';
import { breakfastAssets } from './systems/breakfast-assets.js';
import { createAudio } from './systems/audio.js';
import { openingAssets } from './systems/opening-assets.js';
import { morningAssets } from './systems/morning-assets.js';
import { quizAssets } from './systems/quiz-assets.js';
import { peAssets } from './systems/pe-assets.js';
import { rewardAssets } from './systems/reward-assets.js';
import { beginJourney } from './systems/journey.js';
import { load, resetHero, save as store } from './systems/save.js';
import { narrate, stopNarration, unlockNarration } from './systems/narration.js';

const app = document.querySelector('#app');
const state = load();

// Playing a passed level again is a practice round: what was already earned stays saved as it is.
let replay;
const save = (next = state) => store(replay ? { ...next, ...replay } : next);
function endReplay() {
  Object.assign(state, replay);
  replay = undefined;
  delete document.body.dataset.replay;
}
const audio = createAudio();
let category = 'skin';
let draft = { ...state.hero };
let creatorDrafts = {};
let choosing = true;
let editingFrom;
let lastSpoken;
// Each automatic line is read once per visit; the replay button reads it again.
const heard = new Set();

app.innerHTML = `
  <header class="toolbar">
    <div class="toolbar-inner">
      <button class="brand" data-action="home"><img src="${mark}" width="37" height="37" alt=""><span></span></button>
      <div class="tools"></div>
    </div>
  </header>
  <main class="frame" aria-labelledby="scene-title">
    <div class="stage" data-scene="title">
      <section class="copy"></section>
      <div class="art">
        <div id="world" aria-hidden="true"></div>
        <div class="hero"></div>
        <div class="name-tag" hidden></div>
        <div class="morning-overlay" hidden></div>
        <p class="scene-dialogue" aria-live="polite" hidden></p>
        <div class="panel asset-status" hidden>
          <span id="asset-status-label" role="status"></span>
          <progress aria-labelledby="asset-status-label"></progress>
        </div>
      </div>
    </div>
  </main>
  <dialog class="settings" aria-labelledby="settings-title"></dialog>
  <dialog class="confirm" aria-labelledby="reset-title"></dialog>`;

const copy = app.querySelector('.copy');
const toolbar = app.querySelector('.toolbar-inner');
const toolbarTools = toolbar.querySelector('.tools');
const stage = app.querySelector('.stage');
installDepth({ stage });
const art = stage.querySelector('.art');
const avatar = art.querySelector('.hero');
const world = art.querySelector('#world');
const morningOverlay = art.querySelector('.morning-overlay');
const tag = art.querySelector('.name-tag');
const loading = createLoadingStatus(art.querySelector('.asset-status'));
const transition = createSceneTransition(stage);
let shownLayout;
const settings = app.querySelector('.settings');
const confirm = app.querySelector('.confirm');
const subtitle = art.querySelector('.scene-dialogue');
let resetFrom;

const assets = createAssetLoader({ ...openingAssets, ...morningAssets, ...breakfastAssets, ...quizAssets, ...peAssets, ...rewardAssets });
const navigation = createSceneNavigator({
  beforeLeave(previous, next) {
    stopNarration();
    lastSpoken = undefined;
    if (previous.scene.track === next.scene.track) audio.stopEffects();
    else audio.stopScene();
  },
  render,
  afterEnter(route, { announce }) {
    if (state.created && route.scene.layout === 'morning' && state.journey.morningScene !== route.id) {
      state.journey.morningScene = route.id;
      save(state);
    }
    if (announce) {
      // Moving between steps of one scene (breakfast reminders) must not flash or scroll the screen.
      const arrived = route.scene.layout !== shownLayout;
      if (arrived) transition();
      app.querySelector('#scene-title')?.focus({ preventScroll: true });
      if (arrived) window.scrollTo(0, 0);
    }
    shownLayout = route.scene.layout;
    speak();
    audio.music(route.scene.track, state.audio);
    loadArtwork(route);
  },
});
navigation.register(SCENE.TITLE, {
  layout: 'title', track: 'title', background: 'title-garden', avatar: 'mascot',
  instruction: text => state.created ? text.welcomeBack : text.welcome,
  render: text => titlePanel(text, state.created),
});
navigation.register(SCENE.CREATOR, {
  layout: 'creator', track: 'creator', background: 'creator-studio', avatar: 'editor',
  instruction: text => choosing ? text.creatorChooseVoice : text.creatorVoice,
  render: text => creatorPanel(text, category, draft, choosing, creatorDrafts, Boolean(editingFrom)),
});
installMorningScenes({ stage, overlay: morningOverlay, navigation, audio, speak, settings: () => state.audio });
const openSport = installSport({ navigation, state, stage, audio, text: currentText, persist: () => save(state) });
const openMap = () => navigation.go(SCENE.MAP, { data: {} });
// Levels 1 to 3 are the school day; levels 4 to 6 are installed with the road map.
function openStoryLevel(level, passed = false) {
  const hero = { ...state.hero };
  if (passed && level <= 2) {
    replay = { breakfast: state.breakfast, quiz: state.quiz };
    document.body.dataset.replay = '';
    if (level === 2) {
      state.quiz = undefined;
      classroom.open({ hero, breakfast: replay.breakfast.last });
    } else {
      state.breakfast = { last: null, earnedStars: replay.breakfast.earnedStars, active: newMeal(state.journey.id) };
      navigation.go(SCENE.BREAKFAST, { data: { hero } });
    }
    return;
  }
  if (level === 2) classroom.open({ hero, breakfast: state.breakfast.last });
  else if (level === 3) pe.open(hero);
  else {
    // A finished breakfast that still needs another try starts again.
    if (!state.breakfast?.active && state.breakfast?.last) {
      state.breakfast = { last: null, earnedStars: 0, active: newMeal(state.journey.id) };
      save(state);
    }
    if (!resumeBreakfast()) navigation.go(SCENE.BREAKFAST, { data: { hero } });
  }
}
const pe = installPe({ openSport, navigation, state, stage, assets, audio, speak, stopSpeech: stopNarration, text: currentText, persist: () => save(state) });
installAdventure({ navigation, state, stage, assets, audio, speak, text: currentText, persist: (next = state) => save(next), openLevel: openStoryLevel });
const rewardRoom = installRewardRoom({ navigation, state, stage, assets, audio, speak, text: currentText, persist: save });
const classroom = installClassroom({ navigation, state, stage, assets, audio, speak, persist: () => save(state), openPe: openMap });
const resumeBreakfast = installBreakfast({
  navigation, state, stage, assets, audio, speak, persist: () => save(state), openClassroom: openMap,
});

function currentText() {
  return messages[state.language];
}

function instruction() {
  const { scene, data } = navigation.current;
  return scene.instruction(currentText(), data);
}

function speak({ replay = false, cue = '' } = {}) {
  if (!replay && !state.audio.narration) return;
  const { scene, data } = navigation.current;
  const line = instruction();
  if (!replay && ((lastSpoken?.line === line && lastSpoken.cue === cue) || heard.has(state.language + line))) return;
  heard.add(state.language + line);
  lastSpoken = { line, cue };
  scene.onNarrate?.(data);
  narrate(line, state.language, true);
}

function updateHero() {
  const mode = navigation.current.scene.avatar;
  const editing = mode === 'editor';
  avatar.hidden = !mode || (editing && choosing);
  tag.hidden = !editing || choosing;
  if (!mode) return;
  const hero = editing ? { ...draft, equipment: undefined } : state.created ? state.hero : defaultHero;
  avatar.innerHTML = heroSvg(hero, { mascot: !editing });
  tag.textContent = currentText().options.name[hero.name];
  avatar.setAttribute('role', editing ? 'img' : 'presentation');
  if (editing) avatar.setAttribute('aria-label', currentText().preview + ' · ' + tag.textContent);
  else avatar.removeAttribute('aria-label');
}

function updateSettings() {
  const text = currentText();
  const newJourney = resetFrom === 'new';
  settings.innerHTML = settingsPanel(text, state.audio, state.language);
  confirm.innerHTML = `
    <h2 id="reset-title">${newJourney ? text.newGameQuestion : text.resetQuestion}</h2>
    <p>${newJourney ? text.reward.journeyDetail : text.resetDetail}</p>
    <p class="confirm-error" role="status" hidden>${text.reward.storage}</p>
    <div class="dialog-actions">
      ${button({ action: 'cancel-reset', label: text.cancel, autofocus: true })}
      ${button({ action: 'confirm-reset', label: newJourney ? text.newGame : text.reset, variant: 'primary' })}
    </div>`;
}

function renderControls() {
  const text = currentText();
  app.querySelector('.brand span').textContent = text.home;
  app.querySelector('.brand').setAttribute('aria-label', `${text.game} · ${text.home}`);
  toolbarTools.innerHTML = button({ action: 'settings', label: text.settings, variant: 'tool', symbol: 'settings', iconOnly: true });
  updateSettings();
}

function render({ id, scene, data }) {
  if (replay && !['breakfast', 'breakfast-result', 'classroom'].includes(scene.layout)) endReplay();
  const text = currentText();
  document.documentElement.lang = state.language;
  document.title = text.game;
  stage.dataset.scene = scene.layout;
  stage.dataset.sceneId = id;
  app.dataset.scene = scene.layout;
  stage.dataset.creatorStep = id === SCENE.CREATOR && choosing ? 'choose' : 'edit';
  copy.innerHTML = scene.render(text, data);
  toolbar.querySelector('.meal-header')?.remove();
  const mealHeading = copy.querySelector('.meal-header');
  if (mealHeading) toolbarTools.before(mealHeading);
  morningOverlay.hidden = !scene.renderArt;
  morningOverlay.dataset.step = data?.step ?? 'idle';
  morningOverlay.innerHTML = scene.renderArt?.(text, data) ?? '';
  updateHero();
  if (lastSpoken && lastSpoken.line !== scene.instruction(text, data)) {
    stopNarration();
    lastSpoken = undefined;
  }
  renderSceneCaption(subtitle, copy, art, scene, text, data);
  renderControls();
  loading.translate(text);
  scene.repaint?.(data);
}

async function loadArtwork({ id, scene, data, lifetime }) {
  const setBackground = () => {
    const image = assets.get(scene.background);
    art.style.backgroundImage = image ? `url("${image.src}")` : '';
  };
  setBackground();
  const results = await assets.load(scene.assetScene ?? id, (loaded, total) => {
    if (!lifetime.signal.aborted) loading.progress(loaded, total);
  });
  if (lifetime.signal.aborted) return;
  setBackground();
  loading.finish(results, currentText());
  scene.assetsReady?.({ assets, results, data, signal: lifetime.signal });
}

function openReset(action) {
  resetFrom = action;
  updateSettings();
  confirm.showModal();
}

function selectChoice(button) {
  button.parentElement.querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed', 'false');
  button.setAttribute('aria-pressed', 'true');
}

function enterCreator(returnTo) {
  category = 'skin';
  draft = { ...state.hero };
  creatorDrafts = {};
  editingFrom = returnTo;
  choosing = true;
  navigation.go(SCENE.CREATOR);
}

app.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  audio.unlock();
  unlockNarration();
  audio.music(navigation.current.scene.track, state.audio);
  const { action, option, optionCategory, heroType } = button.dataset;
  const group = button.dataset.category;

  if (heroType) {
    if (!editingFrom && draft.type) creatorDrafts[draft.type] = draft;
    draft = (editingFrom ? undefined : creatorDrafts[heroType]) ?? selectHeroType(draft, heroType, Boolean(editingFrom));
    selectChoice(button);
    copy.querySelector('[data-action=customise]').disabled = false;
    audio.effect('tap', state.audio);
    return;
  }
  if (group && group !== category) {
    category = group;
    selectChoice(button);
    const panel = copy.querySelector('.choice-box');
    panel.innerHTML = choicePanel(currentText(), category, draft);
    panel.scrollTop = 0;
    audio.effect('tap', state.audio);
    return;
  }
  if (option !== undefined) {
    draft[optionCategory] = Number(option);
    if (optionCategory === 'extra') copy.querySelector('.legacy-extra')?.remove();
    selectChoice(button);
    updateHero();
    audio.effect('tap', state.audio);
    return;
  }

  switch (action) {
    case 'continue':
      // Once breakfast has started, the road map is where the child carries on.
      if (state.breakfast?.active || state.breakfast?.last) {
        openMap();
        break;
      }
      if (rewardRoom.resume() || pe.resume() || classroom.resume() || resumeBreakfast()) break;
      if (state.created) {
        navigation.go(state.journey.morningScene, { data: { hero: { ...state.hero } } });
        break;
      }
    case 'start':
      audio.effect('tap', state.audio);
      enterCreator();
      break;
    case 'edit-hero':
      enterCreator(navigation.current);
      break;
    case 'choose-type':
      choosing = true;
      navigation.refresh();
      copy.querySelector('h1').focus();
      speak();
      break;
    case 'customise':
      if (!draft.type) break;
      choosing = false;
      navigation.refresh();
      copy.querySelector('h1').focus();
      speak({ cue: 'customise' });
      break;
    case 'home':
      navigation.go(SCENE.TITLE);
      break;
    case 'new':
    case 'reset':
      openReset(action);
      break;
    case 'cancel-reset':
      confirm.close();
      break;
    case 'confirm-reset':
      if (resetFrom === 'new') {
        if (beginJourney(state, save)) {
          confirm.close();
          navigation.go(SCENE.WAKE_UP, { data: { hero: { ...state.hero } } });
        } else confirm.querySelector('.confirm-error').hidden = false;
        break;
      }
      confirm.close();
      if (settings.open) settings.close();
      resetHero(state);
      draft = { ...state.hero };
      category = 'skin';
      navigation.go(SCENE.TITLE, { restart: true });
      break;
    case 'save':
      state.hero = { ...draft };
      state.created = true;
      save(state);
      audio.effect('confirm', state.audio);
      if (editingFrom) {
        const { id, data } = editingFrom;
        editingFrom = undefined;
        navigation.go(id, { data: data && { ...data, hero: { ...state.hero } } });
      } else navigation.go(SCENE.WAKE_UP, { data: { hero: { ...state.hero } } });
      break;
    case 'settings':
      if (navigation.current.scene.interrupt) {
        navigation.current.scene.interrupt(navigation.current.data);
        navigation.refresh();
        app.querySelector('[data-action="settings"]').focus();
      }
      settings.showModal();
      break;
    case 'close':
      settings.close();
      break;
    case 'music':
    case 'sound':
    case 'narration': {
      const open = settings.open;
      state.audio[action] = !state.audio[action];
      if (action === 'narration') {
        lastSpoken = undefined;
        heard.clear();
        if (state.audio.narration) speak();
        else stopNarration();
      }
      save(state);
      renderControls();
      (open ? settings : app.querySelector('.tools')).querySelector(`[data-action="${action}"]`).focus();
      audio.music(navigation.current.scene.track, state.audio);
      if (action === 'sound') {
        if (state.audio.sound) {
          audio.effect('tap', state.audio);
          const { scene, data } = navigation.current;
          scene.soundChanged?.(data);
        }
        else audio.stopEffects();
      }
      break;
    }
    case 'replay':
      speak({ replay: true });
      break;
  }
});

settings.addEventListener('close', () => {
  app.querySelector('[data-action=settings]').focus();
});

settings.addEventListener('input', event => {
  if (event.target.type !== 'range') return;
  state.audio.volume = Number(event.target.value);
  save(state);
  audio.music(navigation.current.scene.track, state.audio);
});

settings.addEventListener('change', event => {
  if (!event.target.matches('[data-setting-language]') || event.target.value === state.language) return;
  const language = event.target.value;
  navigation.current.scene.interrupt?.(navigation.current.data);
  stopNarration();
  lastSpoken = undefined;
  state.language = language;
  save(state);
  navigation.refresh();
  settings.querySelector('[data-setting-language]').focus();
  speak();
});

async function start() {
  let initial = SCENE.TITLE;
  if (import.meta.env.DEV && new URLSearchParams(location.search).has('scene-test')) {
    const { DEV_SCENE, devScene } = await import('./scenes/dev-scene.js');
    navigation.register(DEV_SCENE, devScene(() => state.language, currentText, { art, world, panel: copy }));
    initial = DEV_SCENE;
  }
  navigation.go(initial, { announce: false });
  startArtwork(world, assets, morningOverlay, () => navigation.current);
}
start();

