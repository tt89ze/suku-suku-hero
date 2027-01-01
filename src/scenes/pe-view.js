import { bodyPoints } from '../systems/progress.js';
import { icon } from '../art/icons.js';
import { heroSvg } from '../characters/avatar.js';
import { heroHandSvg } from '../characters/hero-hand.js';
import { button, sceneHeading } from '../components/game-ui.js';
import { peRules as rules } from '../data/pe-rules.js';
import { peFrame, starBalance } from '../systems/pe.js';

const classmates = [
  { skin: 0, hair: 4, hairColor: 2, style: 2, color: 4, accessory: 3, name: 1 },
  { skin: 3, hair: 0, hairColor: 0, style: 1, color: 3, accessory: 0, name: 3 },
];

function image(assets, id) {
  const asset = assets.get('pe-' + id);
  return asset ? `<img class="pe-${id}" src="${asset.src}" alt="" draggable="false">` : '';
}

export function peInstruction(text, data, result) {
  const labels = text.pe;
  if (data.waiting) return labels.waiting;
  if (data.mode === 'result') return result?.energy === rules.energyMax ? labels.praiseFull : labels.praise;
  if (data.mode === 'practiceDone') return labels.practiceDone + ' ' + labels.groundTip;
  if (data.session?.paused) return labels.pausedTip;
  if (data.mode === 'practice') return labels.practiceTip;
  if (data.mode === 'playing') return labels.groundTip;
  return labels.welcome;
}

// Before and after: shows what the jumping did for a hero who ate a lot at breakfast.
function bodyChange(labels, state) {
  const { before, after } = bodyPoints(state);
  if (!before) return '';
  const figure = (points, name) => `<figure>${heroSvg(state.hero, { plump: Math.min(1, points / 4) })}<figcaption>${name}</figcaption></figure>`;
  return `<div class="pe-body">${figure(before, labels.bodyBefore)}<span aria-hidden="true">➜</span>${figure(after, labels.bodyAfter)}
    <p>${after >= before ? labels.jumpMore : after > 0 ? labels.lighterBit : labels.lighter}</p></div>`;
}

export function pePanel(text, data, state) {
  const labels = text.pe;
  const session = data.session;
  if (data.mode === 'result') {
    const result = state.pe.last;
    const stats = [[result.sport ? labels.points : labels.score, result.jumps], [labels.energy, result.energy], [labels.reward, '+' + result.reward],
      [labels.balance, starBalance(state)]];
    if (result.bonus) stats.push([labels.bonus, '+' + result.bonus]);
    return `<section class="pe-card">${sceneHeading(labels.results, 'pe-title')}
      <p class="pe-lead">${peInstruction(text, data, result)}</p>
      ${bodyChange(labels, state)}
      <dl class="pe-stats results">${stats.map(([name, value]) => `<div><dt>${name}</dt><dd>${value}</dd></div>`).join('')}</dl>
      <p class="pe-lesson">${labels.lesson} ${labels.realPlay}</p>
      <div class="pe-actions">
        ${button({ action: 'pe-replay', label: labels.replay })}
        ${button({ action: 'pe-room', label: labels.room, variant: 'primary', trailing: 'arrow' })}
      </div></section>`;
  }

  if (!session) {
    return `<section class="pe-card">${sceneHeading(data.mode === 'practiceDone' ? labels.practiceDone : labels.title, 'pe-title')}
      <p class="pe-key-hint">${labels.keyHint}</p>
      <p class="pe-lead">${data.mode === 'practiceDone' ? labels.groundTip : peInstruction(text, data)}</p>
      <div class="pe-actions">
        ${button({ action: 'pe-practice', label: data.mode === 'practiceDone' ? labels.practiceAgain : labels.practice })}
        ${button({ action: 'pe-start', label: labels.start, variant: 'primary', trailing: 'arrow' })}
        ${button({ action: 'pe-football', label: '⚽ ' + labels.football })}
        ${button({ action: 'pe-basketball', label: '🏀 ' + labels.basketball })}
      </div></section>`;
  }

  const frame = peFrame(session);
  const seconds = Math.ceil(frame.remaining / 1000);
  return `<div class="pe-hud"><div class="pe-heading">
      ${sceneHeading(labels.lead, 'pe-title')}
      ${button({ action: session.paused ? 'pe-resume' : 'pe-pause', label: session.paused ? labels.resume : labels.pause,
        symbol: session.paused ? 'play' : 'pause' })}
    </div>
    <dl class="pe-stats live"><div><dt>${labels.score}</dt><dd data-pe="score">${session.jumps * rules.jumpScore}</dd></div>
      <div><dt>${labels.time}</dt><dd data-pe="time">0:${String(seconds).padStart(2, '0')}</dd></div>
      <div><dt id="pe-energy-label" title="${labels.energyNote}">${labels.energy}</dt><dd><meter aria-labelledby="pe-energy-label" min="${rules.energyMin}" max="${rules.energyMax}" value="${session.energy}"></meter> <span data-pe="energy">${session.energy}</span></dd></div>
    </dl>
    <div class="pe-hud-guide">
      <p class="pe-game-info">${peInstruction(text, data)}</p>
      <p class="pe-cue" data-pe="cue"></p>
    </div></div>
    <p class="pe-countdown" data-pe="countdown" hidden>
      ${labels.ready}<strong data-pe="countdown-number"></strong>
    </p>
    <div class="pe-jump-wrap">
      <div class="pe-beat" data-pe="beat" aria-hidden="true" hidden><i></i><b></b></div>
      ${button({ action: 'pe-jump', label: labels.jump, variant: 'primary pe-jump', symbol: 'jump' })}
      <p class="pe-feedback" data-pe="message" role="status"></p>
      <p class="pe-key-hint">${labels.keyHint}</p>
    </div><p class="pe-field-lesson">${labels.shortLesson}</p>`;
}

export function peOverlay(data, assets) {
  const session = data.session;
  return `<div class="pe-field${session?.paused ? ' paused' : ''}" data-pe-mode="${data.mode}" aria-hidden="true">
    <div class="pe-clouds" aria-hidden="true">${image(assets, 'cloud')}${image(assets, 'cloud')}</div>
    <div class="pe-trees" aria-hidden="true">${image(assets, 'tree')}${image(assets, 'tree')}</div>
    <div class="pe-classmates">${classmates.map(hero => `<div class="pe-turner">${heroSvg(hero)}</div>`).join('')}</div>
    ${session ? `<div class="pe-ground"></div>` : ''}<div class="pe-hand left">${heroHandSvg(data.hero)}</div>
      <div class="pe-hand right">${heroHandSvg(data.hero)}</div>
    ${data.mode === 'result' ? `<div class="pe-celebration" aria-hidden="true">${icon('star')}${icon('star')}${icon('star')}</div>` : ''}
  </div>`;
}

export function paintPe(stage, data, labels) {
  const session = data.session;
  if (!session) {
    stage.classList?.remove('pe-missed');
    return;
  }
  const frame = peFrame(session);
  const field = stage.querySelector('.pe-field');
  if (!field) return;
  const find = key => stage.querySelector(`[data-pe="${key}"]`);
  const write = (key, text) => {
    const node = find(key);
    const value = String(text);
    if (node.textContent !== value) node.textContent = value;
  };
  const meter = stage.querySelector('meter');
  const jump = stage.querySelector('[data-action="pe-jump"]');
  write('score', session.jumps * rules.jumpScore);
  write('energy', session.energy);
  write('time', '0:' + String(Math.ceil(frame.remaining / 1000)).padStart(2, '0'));
  if (meter.value !== session.energy) meter.value = session.energy;
  const countingDown = !session.paused && frame.countdown > 0;
  const countdown = find('countdown');
  const cue = find('cue');
  if (countdown.hidden === countingDown) countdown.hidden = !countingDown;
  if (cue.hidden !== countingDown) cue.hidden = countingDown;
  if (countingDown) write('countdown-number', Math.ceil(frame.countdown / 1000));
  else write('cue', session.paused ? labels.paused : frame.available ? labels.jumpNow : labels.watch);
  const feedback = data.feedback;
  const message = session.paused ? labels.paused
    : feedback && session.elapsed - feedback.at < 1150 ? labels[feedback.kind]
    : session.practice ? labels.practiceProgress(Math.min(frame.cycle + 1, rules.practiceCycles), rules.practiceCycles) : '';
  write('message', message);
  const missed = !session.paused && (feedback?.kind === 'miss' || feedback?.kind === 'missedCycle') &&
    session.elapsed - feedback.at < 800;
  stage.classList?.toggle('pe-missed', missed);
  cue.classList.toggle('on-beat', frame.available);
  field.classList.toggle('paused', session.paused);
  const beat = find('beat');
  if (beat?.lastElementChild) {
    const until = ((rules.ground - frame.phase + rules.cycle) % rules.cycle) / rules.cycle;
    const landed = session.elapsed < session.lockUntil && feedback?.kind === 'success';
    beat.hidden = session.paused || !frame.ready;
    beat.classList.toggle('now', frame.available);
    beat.classList.toggle('good', landed);
    beat.style.setProperty('--ring', frame.available || landed ? '1' : (1 + until * 1.6).toFixed(3));
    const word = landed ? '✓' : frame.available ? labels.jump : labels.watch;
    if (beat.lastElementChild.textContent !== word) beat.lastElementChild.textContent = word;
  }
  jump.classList.toggle('on-beat', frame.available);
  const disabled = String(session.paused || !frame.ready || session.elapsed < session.lockUntil);
  if (jump.getAttribute('aria-disabled') !== disabled) jump.setAttribute('aria-disabled', disabled);
  field.style.setProperty('--pe-lift', `${-(data.visual?.lift ?? 0) * 4}cqh`);
  field.style.setProperty('--pe-bob', `${(data.visual?.lift ?? 0) * 7}cqh`);
}
