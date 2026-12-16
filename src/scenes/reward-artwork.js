import { icon } from '../art/icons.js';
import { heroSvg } from '../characters/avatar.js';
import { rewardById, roomAreas } from '../data/rewards.js';

const getPosition = ([x, y]) => `--x:${x * 100}%;--y:${y * 100}%`;

export function rewardZones(item) {
  return `<div class="reward-zones" aria-hidden="true">${item.areas.map(area => {
    const [x, y, right, bottom] = roomAreas[area];
    return `<i style="${getPosition([x, y])};--w:${(right - x) * 100}%;--h:${(bottom - y) * 100}%"></i>`;
  }).join('')}</div>`;
}

export function rewardPicture(assets, id) {
  const image = assets.get('reward-' + id);
  return image ? `<img src="${image.src}" alt="" draggable="false">` : '';
}

export function rewardArtwork(text, ui, state, assets) {
  const labels = text.reward;
  const edit = ui.edit;
  const item = edit && rewardById[edit.id];
  const hero = ui.preview ? { ...state.hero, equipment: ui.preview } : state.hero;
  const slotName = id => rewardById[id].name[text.locale];
  const clock = performance.now() / 1000;
  return `<div class="reward-field${item ? ' editing' : ''}" aria-label="${labels.roomName(text.options.name[hero.name])}">
    <div class="reward-wallpaper" aria-hidden="true">${rewardPicture(assets, 'bedroom')}</div>
    <div class="reward-curtains" aria-hidden="true">${rewardPicture(assets, 'curtains')}</div>
    <i class="reward-sunbeam" aria-hidden="true"></i>
    ${item ? rewardZones(item) : ''}
    ${Object.entries(state.room.placed).map(([id, point]) =>
      `<button class="reward-piece piece-${id}${edit?.id === id ? ' moving' : ''}" data-room-item="${id}" style="${getPosition(point)}"
        aria-label="${labels.move} · ${slotName(id)}">${rewardPicture(assets, id)}</button>`).join('')}
    ${Object.entries(state.room.pets).map(([id, point]) => {
      const duration = id === 'kitten' ? 23 : 29;
      const phase = (clock + (id === 'kitten' ? 0 : 6)) % duration;
      return `<button class="reward-pet pet-${id}" data-reward-action="pet-hello" data-reward-id="${id}"
        style="${getPosition(point)};--pet-duration:${duration}s;--pet-delay:${-phase}s"
        aria-label="${labels.petName(slotName(id))}">${rewardPicture(assets, id)}</button>`;
    }).join('')}
    <div class="reward-hero" role="img" aria-label="${text.options.name[hero.name]}">${heroSvg(hero)}</div>
    ${item ? `<div class="reward-piece piece-${item.id} reward-ghost" style="${getPosition(edit.point)}" aria-hidden="true">${rewardPicture(assets, item.id)}</div>` : ''}
    ${ui.celebrate ? `<div class="reward-sparkle" aria-hidden="true">${icon('star')}${icon('star')}${icon('star')}</div>` : ''}
  </div>`;
}
