import { icon } from '../art/icons.js';
import { heroSvg } from '../characters/avatar.js';
import { heroHandSvg } from '../characters/hero-hand.js';
import { button, sceneHeading } from '../components/game-ui.js';
import { foodById, foodGroups, foods, plateGroups } from '../data/breakfast-foods.js';
import { breakfastRules } from '../data/breakfast-rules.js';
import { canEat, hasRecoveryBite, heaviness, plumpness, mealEnergy, mealStats, platePortions } from '../systems/breakfast.js';

export function picture(id, assets, label = '') {
  const image = assets.get(id);
  return image ? `<img src="${image.src}" alt="${label}" draggable="false">` : '<span class="food-placeholder" aria-hidden="true"></span>';
}

function meter(labels, meal, live = false) {
  const portions = platePortions(meal, live);
  const total = plateGroups.reduce((sum, group) => sum + portions[group], 0);
  return `<section class="meal-meter" aria-label="${labels.meter}">
    <div class="meter-heading"><strong>${labels.meter}</strong><span>${live ? labels.portions : labels.portionShare}</span></div>
    <div class="portion-bar" aria-hidden="true">${plateGroups.map(group =>
      `<span class="${group}" style="flex-grow:${portions[group]}"></span>`).join('')}</div>
    <ul class="portion-key">
      ${plateGroups.map(group => `<li class="${group}"><span>${labels.groups[group]}</span>
        <b>${live ? portions[group] : total ? Math.round(portions[group] / total * 100) + '%' : '0%'}</b>
      </li>`).join('')}
    </ul>
  </section>`;
}

function energy(labels, value) {
  return `<div class="meal-energy${value < 25 ? ' low' : ''}">
    <span id="breakfast-energy-label" title="${labels.gameEnergyNote}">${labels.energy}</span>
    <meter aria-labelledby="breakfast-energy-label" aria-description="${labels.gameEnergyNote}" min="0" max="${breakfastRules.energyMax}" value="${value}"></meter>
    <strong>${value}</strong>
  </div>`;
}

function foodCatalogue(text, meal, ui, assets, streak) {
  const labels = text.breakfast;
  const highlight = group => streak >= breakfastRules.mumAt && group === 'vegetable' || streak >= breakfastRules.dadAt && group === 'fruit';
  const unavailable = ui.phase !== 'idle' ? ' aria-disabled="true"' : '';
  return `<div class="food-tabs" role="group" aria-label="${labels.choose}">
      ${foodGroups.map(group => `<button class="food-tab ${group}${highlight(group) ? ' suggested' : ''}" data-food-group="${group}"
        aria-pressed="${group === ui.group}"${unavailable}>${labels.groups[group]}${highlight(group) ? icon('arrow') : ''}</button>`).join('')}
      </div>
      <div class="food-options" role="group" aria-label="${labels.groups[ui.group]}">
      ${foods.filter(item => item.group === ui.group).map(item => `<button class="food-tile ${item.group} current-group${highlight(item.group) ? ' suggested' : ''}"
        data-food-id="${item.id}" aria-pressed="${item.id === meal.pending}"${canEat(meal, item.id) ? unavailable : ' disabled'}>
        ${picture(item.illustration, assets)}<span>${item.name[text.locale]}</span></button>`).join('')}
      </div>`;
}

export function breakfastPanel(text, meal, ui, hero, assets) {
  const labels = text.breakfast;
  const pending = foodById[meal.pending];
  const plateAction = pending?.group === 'drink' ? labels.sip : labels.eat;
  const stats = mealStats(meal.bites);
  const energyValue = mealEnergy(meal, true);
  const shownBites = meal.bites.length + Number(pending?.group === 'drink');
  const recoveryBite = hasRecoveryBite(meal);
  const biteLabel = shownBites > breakfastRules.maxBites ? labels.extraBite(shownBites)
    : `${labels.bites} <strong>${shownBites}/${breakfastRules.maxBites}</strong>`;
  const low = stats.streak >= breakfastRules.lowAt;
  const message = ui.phase === 'picking' ? labels.picking : ui.phase === 'eating' ? labels.chewing
    : ui.phase === 'drinking' ? labels.drinking : pending ? plateAction
    : recoveryBite ? labels.optionalBite : ui.notice === 'recovery' ? labels.recoveryHint
      : low ? labels.lowHint : ui.notice === 'water' ? labels.waterNote : labels.empty;
  const mood = ui.notice === 'recovery' ? 'recovering' : low ? 'sleepy' : '';
  return `${sceneHeading(ui.notice === 'recovery' ? text.refine.recoveryDone : low
    ? text.refine.recovery : stats.streak >= breakfastRules.mumAt ? text.refine.reminder : labels.title, 'meal-header')}
  <div class="meal-layout">
  <div class="meal-caption" data-caption-slot></div>
  <div class="meal-family" aria-hidden="true"></div>
  <figure class="meal-mirror ${mood}${heaviness(meal.bites) ? ' heavier' : ''}">
    <p class="mirror-bubble">${labels.bubbles[Math.min(heaviness(meal.bites), labels.bubbles.length - 1)]}</p>
    ${heroSvg(hero, { plump: plumpness(meal.bites) })}
    ${heaviness(meal.bites) >= 3 ? '<span class="sweat" aria-hidden="true">💦</span>' : ''}
    <div class="junk-pips" aria-hidden="true">${Array.from({ length: breakfastRules.junkLimit }, (_, i) => `<i class="${i < heaviness(meal.bites) ? 'on' : ''}">🎈</i>`).join('')}</div>
    <figcaption>${heaviness(meal.bites) >= breakfastRules.junkLimit ? labels.bodyHeavy
      : heaviness(meal.bites) ? labels.bodyChanging : labels.yourCharacter}</figcaption>
  </figure>
  <div class="meal-play">
  <div class="meal-artwork ${mood} ${ui.phase}">
    ${foodCatalogue(text, meal, ui, assets, stats.streak)}
    <div class="meal-stats">
      ${energy(labels, energyValue)}
      <div class="bite-count${shownBites > breakfastRules.maxBites ? ' recovery-count' : ''}">${biteLabel}</div>
    </div>
    <div class="meal-place">
      <div class="meal-serving">
        <div class="meal-place-plate">
          ${low ? '<span class="sleep-cue" aria-hidden="true">z z Z</span>' : ''}
          <button class="eat-plate" data-meal-action="eat" aria-disabled="${!canEat(meal, meal.pending) || ui.phase !== 'idle'}"
            aria-label="${pending ? `${plateAction}. ${labels.pending}: ${pending.name[text.locale]}` : labels.empty}">
            ${picture('breakfast-plate', assets)}
            ${pending ? `<span class="food-on-plate">${picture(pending.illustration, assets)}</span>` : ''}
          </button>
          ${ui.notice === 'recovery' ? `<span class="meal-sparkle" aria-hidden="true">${icon('star')}${icon('star')}${icon('star')}</span>` : ''}
        </div>
      </div>
      <div class="meal-place-status">
        <div class="plate-status" role="status">${message}${pending && ui.phase === 'idle' ? `<b>${pending.name[text.locale]}</b>` : ''}</div>
        ${low ? `<button class="broccoli-cue" data-food-group="vegetable" aria-label="${labels.groups.vegetable}"${ui.phase === 'idle' ? '' : ' aria-disabled="true"'}>${picture('broccoli-cue', assets)}</button>` : ''}
        <div class="eaten-marker" aria-label="${labels.eaten} ${meal.bites.length}">${icon('check')} ${meal.bites.length}</div>
      </div>
    </div>
    ${meter(labels, meal, true)}
    <div class="meal-hand meal-hand-left" aria-hidden="true">${heroHandSvg(hero)}</div>
    <div class="meal-hand meal-hand-right" aria-hidden="true">${heroHandSvg(hero)}</div>
  </div>
  <button class="primary cue-button meal-full" data-meal-action="full"${energyValue === breakfastRules.energyMax && !ui.finishAfter ? ' data-action-cue' : ''}>
    <span class="cue-button-icon">${icon('check')}</span>${labels.full}
  </button>
  </div>
  </div>`;
}

export function resultsPanel(text, receipt, balance, ui, assets, hero) {
  const labels = text.breakfast;
  const retry = heaviness(receipt.bites) >= breakfastRules.junkLimit;
  return `<div class="result-header">
    <div class="meal-head">${sceneHeading(labels.results)}</div>
    <div class="meal-rating" aria-label="${labels.rating}: ${receipt.rating}/3">
      ${[1, 2, 3].map(star => `<span class="${star <= receipt.rating ? 'filled' : ''}">${icon('star')}</span>`).join('')}
      <strong>${receipt.rating}/3</strong>
    </div>
    <p class="meal-feedback">${retry ? labels.tooMuch : labels.feedback[receipt.rating]}</p>
    ${retry ? `<div class="meal-tired">${heroSvg(hero, { plump: plumpness(receipt.bites) })}</div>` : ''}
    <div class="result-reward"><strong>+${receipt.reward} ${labels.reward}</strong><span>${labels.total} <b>${balance}</b></span></div>
    </div>
    ${resultsArtwork(text, receipt, ui, assets, hero)}
    <div class="result-summary">
      ${meter(labels, receipt)}
      <p class="score-note">${labels.scoring}</p>
      <div class="result-actions">
        ${button({ action: 'meal-review', label: ui.review ? labels.hideReview : labels.review })}
        <button class="primary cue-button" data-action="${retry ? 'meal-retry' : 'meal-school'}" data-action-cue>
          <span class="cue-button-icon">${icon('arrow')}</span>${retry ? labels.retry : labels.school}
        </button>
      </div>
    </div>`;
}

function resultsArtwork(text, receipt, ui, assets, hero) {
  const labels = text.breakfast;
  const review = new Map();
  if (ui.review) {
    for (const id of receipt.bites) review.set(id, (review.get(id) ?? 0) + 1);
  }
  return `<div class="result-artwork">
    ${hero ? `<div class="result-sleeve">${heroHandSvg(hero)}</div>` : ''}
    <div class="result-comparison">
      <section><h2>${labels.plateActual}</h2>
        <div class="result-plate">
          ${picture('breakfast-plate', assets)}
          <div class="meal-contents" aria-hidden="true">${receipt.bites.map(id => picture(foodById[id].illustration, assets)).join('')}</div>
        </div>
      </section>
      <section>
        <h2>${labels.reference}</h2>
        <svg class="result-plate-chart" viewBox="0 0 160 160" role="img"
          aria-label="${labels.referenceGrain}, ${labels.referenceProtein}, ${labels.referenceProduce}">
          <circle cx="80" cy="80" r="78" fill="#fff9e7" stroke="#718c69" stroke-width="1.5"/>
          <path d="M80 80 V8 A72 72 0 0 1 152 80 Z" fill="var(--meal-grain)"/>
          <path d="M80 80 H152 A72 72 0 0 1 80 152 Z" fill="var(--meal-protein)"/>
          <path d="M80 152 A72 72 0 0 1 80 8 Z" fill="var(--meal-vegetable)"/>
          <g fill="var(--ink)" text-anchor="middle" font-size="11" font-weight="750" aria-hidden="true">
            <text x="113" y="53">${labels.referenceGrain}</text>
            <text x="113" y="114">${labels.referenceProtein}</text>
            <text x="44" y="77"><tspan x="44">${labels.referenceProduceLines[0]}</tspan><tspan x="44" dy="14">${labels.referenceProduceLines[1]}</tspan></text>
          </g>
        </svg>
      </section>
    </div>
    ${ui.review && review.size ? `<ul class="result-food-list">${[...review].map(([id, count]) =>
      `<li>${foodById[id].name[text.locale]} × ${count}</li>`).join('')}</ul>` : ''}
    ${!receipt.bites.length ? `<p>${labels.emptyPlate}</p>` : ''}
    </div>`;
}
