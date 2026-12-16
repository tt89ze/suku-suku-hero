import { button, sceneHeading } from '../components/game-ui.js';
import { icon } from '../art/icons.js';
import { heroSvg } from '../characters/avatar.js';
import { creatorChoices, heroTypes } from '../characters/options.js';

export const creatorCategories = {
  skin: ['skin'],
  hair: ['hair', 'hairColor'],
  shirt: ['shirt', 'shirtColor'],
  pants: ['pants', 'pantsColor'],
  shoes: ['shoes', 'shoesColor'],
  extra: ['extra'],
};

function categoryLabel(text, category, hero) {
  return hero.type === 'girl' && category === 'pants' ? text.girlBottoms.category : text.creatorCategories[category];
}

export function creatorPanel(text, category, hero, choosing, drafts = {}, editing = false) {
  const labels = text.refine;
  if (choosing) return `
    ${sceneHeading(labels.chooseHero)}
    <div class="creator-caption" data-caption-slot></div>
    <div class="hero-types" role="group" aria-label="${labels.chooseHero}">
      ${Object.entries(heroTypes).map(([type, model]) => `
        <button class="hero-type hero-type-${type}" data-hero-type="${type}" aria-pressed="${hero.type === type}">
          ${heroSvg({ ...(editing || hero.type === type ? hero : drafts[type] ?? model), type, equipment: undefined })}<strong>${labels[type]}</strong><span class="type-tick">${icon('check')}</span>
        </button>`).join('')}
    </div>
    <button class="primary" data-action="customise"${hero.type ? '' : ' disabled'}>${labels.customise}${icon('arrow')}</button>`;
  const navigationLabels = { boy: text, girl: text.girlCreatorNavigation }[hero.type] ?? text.creatorCategories;
  return `
    <div class="scene-heading">
      ${sceneHeading(text.creator)}
      <div class="creator-caption" data-caption-slot></div>
      ${button({ action: 'choose-type', label: labels.changeType, symbol: 'back' })}
    </div>
    <div class="editor">
      <div class="categories" role="group" aria-label="${text.creator}">
        ${Object.keys(creatorCategories).map(key => `<button class="category" data-category="${key}"
          aria-pressed="${key === category}">${navigationLabels[key]}</button>`).join('')}
      </div>
      <div class="panel choice-box" role="region" aria-labelledby="choice-title" tabindex="0">${choicePanel(text, category, hero)}</div>
    </div>
    <div class="creator-actions">
      <div class="creator-names"><h2 id="choose-name">${text.name}</h2><div class="choices" role="group" aria-labelledby="choose-name">${optionButtons(text, 'name', hero)}</div></div>
      ${button({ action: 'save', label: text.ready, variant: 'primary', symbol: 'check' })}
    </div>`;
}

export function choicePanel(text, category, hero) {
  const groups = creatorCategories[category];
  const groupLabels = hero.type === 'girl' && category === 'pants' ? text.girlBottoms : text;
  const title = categoryLabel(text, category, hero);
  const panelLabel = groups.length > 1
    ? `<span id="choice-title" hidden>${title}</span>`
    : `<h2 id="choice-title">${title}</h2>`;
  return `${panelLabel}
    ${category === 'extra' && hero.extra === undefined && hero.accessory
      ? `<p class="legacy-extra">${text.savedExtra(text.options.accessory[hero.accessory])}</p>` : ''}
    ${groups.map(key => `<div class="creator-option-group" data-creator-group="${key}">
      ${groups.length > 1 ? `<h3 id="choice-${key}">${groupLabels[key]}</h3>` : ''}
      <div class="choices" aria-labelledby="${groups.length > 1 ? `choice-${key}` : 'choice-title'}" role="group">${optionButtons(text, key, hero)}</div>
    </div>`).join('')}`;
}

export function optionButtons(text, category, hero) {
  let key = category;
  if (category === 'hair' && hero.type === 'boy') key = 'boyHair';
  if (category === 'pants' && hero.type === 'girl') key = 'girlPants';
  const options = category === 'extra' ? text.options.extra[hero.type ?? 'boy'] : text.options[key];
  return options.map((label, i) => {
    const value = creatorChoices[category][i];
    const swatch = typeof value === 'string' && value.startsWith('#')
      ? `<span class="swatch" style="--swatch:${value}" aria-hidden="true"></span>` : '';
    return `<button class="choice" data-option="${i}" data-option-category="${category}" aria-pressed="${i === hero[category]}">${swatch}${label}</button>`;
  }).join('');
}
