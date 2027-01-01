import { icon } from '../art/icons.js';
import { heroSvg, wearableThumbnail } from '../characters/avatar.js';
import { sceneHeading } from '../components/game-ui.js';
import { rewardById, rewardCategories, rewards } from '../data/rewards.js';
import { starBalance } from '../systems/pe.js';
import { levelProgress } from '../systems/progress.js';
import { mapIcons } from '../data/adventure.js';
import { isOwned, purchaseStatus, rewardEquipment } from '../systems/reward-room.js';
import { rewardPicture } from './reward-artwork.js';

const panels = ['room', 'shop', 'inventory', 'wardrobe'];
const panelIcons = { room: 'reward-room', shop: 'reward-shop', inventory: 'reward-items', wardrobe: 'reward-wardrobe' };

export function rewardButton(action, label, { id, symbol, active, kind = 'quiet', key, aria } = {}) {
  return `<button type="button" class="${kind}" data-reward-action="${action}"${id ? ` data-reward-id="${id}"` : ''}
    ${key ? ` data-reward-key="${key}"` : ''}${active === undefined ? '' : ` aria-pressed="${active}"`}${aria ? ` aria-label="${label} · ${aria}"` : ''}>
    ${symbol ? icon(symbol) : ''}${label}</button>`;
}

export function rewardInstruction(text, ui) {
  const labels = text.reward;
  if (ui.edit) return labels.editTip;
  return ({ shop: labels.shopTip, inventory: labels.inventoryTip, wardrobe: labels.wardrobeTip })[ui.panel] ?? text.refine.roomVoice;
}

function itemPicture(assets, item, className, type) {
  const artwork = item.slot ? wearableThumbnail(type, item.slot, item.id) : rewardPicture(assets, item.id);
  return `<div class="${className} reward-item-picture" data-item-category="${item.category}" data-item-art="${item.id}">${artwork}</div>`;
}

function statusOf(state, item, labels) {
  if (state.room.equipment[item.slot] === item.id) return labels.worn;
  if (state.room.placed[item.id]) return labels.placed;
  if (state.room.pets[item.id]) return labels.activePet;
  if (isOwned(state.room, item.id)) return labels.owned;
  return purchaseStatus(state, item.id) === 'available' ? labels.available : labels.needStars;
}

function card(text, ui, state, assets, item) {
  const labels = text.reward;
  const name = item.name[text.locale];
  const options = { id: item.id, key: 'item-' + item.id, aria: name };
  const owned = isOwned(state.room, item.id);
  const equipped = state.room.equipment[item.slot] === item.id;
  const invited = Boolean(state.room.pets[item.id]);
  const inRoom = Boolean(state.room.placed[item.id]);
  let controls;
  if (ui.panel === 'shop') controls = rewardButton('inspect', owned ? labels.inspect : labels.buy, options);
  else if (item.slot) controls = rewardButton('try', equipped ? labels.worn : labels.preview, options);
  else if (item.type === 'pet') controls = invited
    ? rewardButton('dismiss', labels.store, options)
    : rewardButton('pet', labels.choosePet, options);
  else controls = rewardButton('edit', inRoom ? labels.move : labels.place, options);
  return `<article class="reward-card" data-reward-card="${item.id}">
    ${itemPicture(assets, item, 'reward-thumbnail', state.hero.type)}
    <div class="reward-card-detail"><h3>${name}</h3><p class="reward-state">${statusOf(state, item, labels)}</p>
    ${ui.panel === 'shop' ? `<span class="reward-price">${icon('star')}${labels.price(item.price)}</span>` : ''}
    ${controls}</div>
  </article>`;
}

function editPanel(text, ui, state, assets) {
  const labels = text.reward;
  const item = rewardById[ui.edit.id];
  const options = { id: item.id };
  return `<div class="reward-edit-panel">
    <header class="reward-edit-heading">
      ${itemPicture(assets, item, 'reward-thumbnail')}<h2>${item.name[text.locale]}</h2>
    </header>
    <p>${labels.editTip}</p>
    <div class="reward-arrows" role="group" aria-label="${item.name[text.locale]}">
      ${[['left', '←'], ['up', '↑'], ['down', '↓'], ['right', '→']].map(([direction, arrow]) =>
        `<button type="button" class="quiet" data-reward-action="nudge" data-reward-id="${direction}"
          aria-label="${labels[direction]}" title="${labels[direction]}">${arrow}</button>`).join('')}
      ${item.areas.length > 1 ? rewardButton('spot', labels.nextSpot) : ''}
    </div>
    <div class="reward-edit-actions">
      ${rewardButton('place', labels.placeHere, { ...options, kind: 'primary' })}${rewardButton('cancel-edit', labels.cancel)}
      ${state.room.placed[item.id] ? rewardButton('store', labels.store, options) : ''}
    </div>
  </div>`;
}

function listPanel(text, ui, state, assets) {
  const labels = text.reward;
  if (ui.edit) return editPanel(text, ui, state, assets);
  const visible = rewards.filter(item => {
    const owned = isOwned(state.room, item.id);
    if (ui.panel === 'room') return owned && (item.type === 'room' || state.room.pets[item.id]);
    if (ui.panel === 'wardrobe') return owned && item.type === 'equipment';
    return (ui.panel === 'shop' || owned) && (ui.filter === 'all' || item.category === ui.filter);
  });
  const empty = ui.panel === 'room' ? labels.noDecor : Object.keys(state.room.owned).length ? labels.noCategory : labels.empty;
  const wardrobe = ui.panel === 'wardrobe';
  const showFilters = ui.panel === 'shop' || ui.panel === 'inventory';
  return `<div class="reward-tools">
    <h2>${labels[ui.panel]}</h2>
    ${showFilters ? `<label class="reward-filter"><span>${labels.category}</span><select data-reward-filter>
      ${['all', ...rewardCategories].map(key => `<option value="${key}"${key === ui.filter ? ' selected' : ''}>${labels[key]}</option>`).join('')}
    </select></label>` : ''}
  </div>
  ${ui.panel === 'room' ? `<p class="reward-room-tip">${labels.intro}</p>${trophies(text, state)}` : ''}
  ${ui.panel !== 'room' ? '<div class="reward-caption" data-caption-slot></div>' : ''}
  ${wardrobe ? `<div class="reward-originals">
      ${[['outfit', 'freeOutfit'], ['accessory', 'freeAccessory'], ['hat', 'freeHat']].map(([slot, title]) =>
        rewardButton('original', labels[title], { id: slot, active: !state.room.equipment[slot] &&
          (slot !== 'accessory' || !state.room.equipment.hat) })).join('')}
    </div><p class="reward-wardrobe-tip">${labels.hatRule}</p>` : ''}
  <div class="reward-list" tabindex="0" aria-label="${labels[ui.panel]}">
    ${visible.length ? visible.map(item => card(text, ui, state, assets, item)).join('') : `<p class="reward-empty">${wardrobe ? labels.original : empty}</p>`}
  </div>`;
}

// A shelf of medals for finished levels, and how much of the shop has been collected.
function trophies(text, state) {
  const { done } = levelProgress(state);
  return `<div class="reward-trophies">
    <ul>${done.map((won, i) => `<li class="${won ? 'won' : ''}" title="${text.adventure.names[i]}" aria-label="${text.adventure.names[i]}">${won ? mapIcons[i] : '🔒'}</li>`).join('')}</ul>
    <p>🏆 ${done.filter(Boolean).length}/${done.length} · 🎁 ${Object.keys(state.room.owned).length}/${rewards.length}</p>
  </div>`;
}

function modal(text, ui, state, assets) {
  const labels = text.reward;
  const dialog = ui.dialog;
  if (!dialog) return '';
  const item = rewardById[dialog.id];
  const name = item.name[text.locale];
  const canBuy = purchaseStatus(state, item.id) === 'available';
  const tryOn = dialog.kind === 'try';
  const artwork = item.slot ? `<div class="reward-dialog-art reward-character-preview" data-item-category="${item.category}">
    ${heroSvg({ ...state.hero, equipment: rewardEquipment(state.room.equipment, item.slot, item.id) })}
  </div>` : itemPicture(assets, item, 'reward-dialog-art');
  return `<dialog class="reward-dialog" aria-labelledby="reward-dialog-title">
    ${artwork}
    <h2 id="reward-dialog-title">${name}</h2><p>${item.detail[text.locale]}</p>
    ${dialog.kind === 'shop' ? `<p>${canBuy ? labels.purchaseText(name, item.price)
      : purchaseStatus(state, item.id) === 'insufficient' ? labels.insufficient : statusOf(state, item, labels)}</p>` : ''}
    ${tryOn && item.slot !== 'outfit' ? `<p>${labels.hatRule}</p>` : ''}
    <div class="dialog-actions">
      ${rewardButton('close', labels.cancel)}
      ${canBuy && !tryOn ? rewardButton('purchase', labels.confirm, { kind: 'primary' }) : ''}
      ${tryOn ? rewardButton('wear', labels.wear, { kind: 'primary' }) : ''}
    </div>
  </dialog>`;
}

export function rewardPanel(text, ui, state, assets) {
  const labels = text.reward;
  return `<div class="reward-sidebar"><header class="reward-heading">
    ${sceneHeading(labels.title)}<div class="reward-balance" aria-label="${labels.stars} · ${labels.price(starBalance(state))}">
      ${icon('star')}<span>${labels.stars}</span><strong data-reward-balance>${starBalance(state)}</strong></div>
  </header>
  <div class="reward-content">${listPanel(text, ui, state, assets)}</div>
  <p class="reward-notice" data-reward-notice role="status">${ui.notice ? labels[ui.notice] : ''}</p></div>
  <div class="reward-nav" role="group" aria-label="${labels.title}">
    <button type="button" class="primary cue-button reward-replay" data-reward-action="replay" data-action-cue>
      <span class="cue-button-icon">${icon('arrow')}</span>${labels.playAgain}
    </button>
    ${rewardButton('map', text.adventure.map, { kind: 'primary reward-map' })}
    ${panels.map(id => rewardButton('panel', labels[id], { id, active: id === ui.panel, symbol: panelIcons[id] })).join('')}
  </div>${modal(text, ui, state, assets)}`;
}
