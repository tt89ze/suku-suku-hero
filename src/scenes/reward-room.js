import { rewardById, roomAreas } from '../data/rewards.js';
import { beginJourney, journeyComplete } from '../systems/journey.js';
import { confirmPurchase, equipReward, isOwned, nearestPlacement, placeReward, purchaseStatus, rewardEquipment } from '../systems/reward-room.js';
import { SCENE } from './navigation.js';
import { rewardArtwork, rewardZones } from './reward-artwork.js';
import { rewardInstruction, rewardPanel } from './reward-view.js';

const shifts = { left: [-.035, 0], right: [.035, 0], up: [0, -.035], down: [0, .035] };

export function installRewardRoom({ navigation, stage, state, assets, audio, speak, text, persist }) {
  const effect = name => audio.effect('reward-' + name, state.audio);

  function enter({ data: ui, signal }) {
    let drag;
    let blockClickUntil = 0;
    let animationTimer;
    const field = () => stage.querySelector('.reward-field');
    const announce = key => {
      ui.notice = key;
      stage.querySelector('[data-reward-notice]').textContent = text().reward[key];
    };
    const focus = selector => stage.querySelector(selector)?.focus({ preventScroll: true });

    function refresh(selector, preserveScroll = true) {
      const scroll = stage.querySelector('.reward-list')?.scrollTop ?? 0;
      const panelScroll = stage.querySelector('.reward-sidebar')?.scrollTop ?? 0;
      navigation.refresh();
      const list = stage.querySelector('.reward-list');
      if (list && preserveScroll) list.scrollTop = scroll;
      if (preserveScroll) stage.querySelector('.reward-sidebar').scrollTop = panelScroll;
      if (selector) focus(selector);
    }

    function saved(outcome, key, sound) {
      ui.notice = outcome === 'saved' ? key : outcome === 'storage' ? 'storage' : 'invalid';
      if (outcome === 'saved') {
        clearTimeout(animationTimer);
        ui.celebrate = true;
        effect(sound);
        animationTimer = setTimeout(() => {
          ui.celebrate = false;
          stage.querySelector('.reward-sparkle')?.remove();
        }, 850);
      }
    }

    function closeDialog(selector = ui.returnFocus) {
      if (ui.dialog?.confirmation) ui.dialog.confirmation.used = true;
      ui.dialog = null;
      ui.preview = null;
      refresh(selector);
    }

    if (!state.room.visited && journeyComplete(state)) {
      const room = { ...state.room, visited: true };
      if (persist({ ...state, room })) state.room = room;
      else announce('storage');
    }
    effect('welcome');

    function edit(id) {
      const item = rewardById[id];
      if (!isOwned(state.room, id) || item?.type !== 'room') return false;
      ui.panel = 'room';
      ui.edit = { id, point: state.room.placed[id] ?? item.position, area: 0, valid: true };
      ui.notice = null;
      return true;
    }

    function greetPet(id, button) {
      effect(id);
      button.classList.remove('greeting');
      button.getBoundingClientRect();
      button.classList.add('greeting');
      announce('petHello');
    }

    function endEdit(outcome) {
      if (outcome === 'saved') ui.edit = null;
      saved(outcome, 'saved', 'place');
      refresh(ui.edit ? '[data-reward-action="place"]' : '[data-reward-action="panel"][data-reward-id="room"]');
    }

    function updatePreview(point, valid) {
      const ghost = field()?.querySelector('.reward-ghost');
      if (!ghost) return;
      ghost.style.setProperty('--x', point[0] * 100 + '%');
      ghost.style.setProperty('--y', point[1] * 100 + '%');
      ghost.classList.toggle('invalid', !valid);
      const confirm = stage.querySelector('[data-reward-action="place"]');
      if (confirm) confirm.disabled = !valid;
    }

    function moveTo(point) {
      const item = rewardById[ui.edit.id];
      const valid = nearestPlacement(item, point);
      ui.edit.valid = Boolean(valid);
      if (valid) ui.edit.point = valid;
      updatePreview(valid ?? point, Boolean(valid));
      if (!valid) announce('invalid');
      else if (ui.notice === 'invalid') {
        ui.notice = null;
        stage.querySelector('[data-reward-notice]').textContent = '';
      }
      return valid;
    }

    function coordinates(event, target) {
      const rect = target.getBoundingClientRect();
      return [Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)),
        Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height))];
    }

    function step(direction) {
      const item = rewardById[ui.edit.id];
      const delta = shifts[direction];
      const next = ui.edit.point.map((value, i) => value + delta[i]);
      const valid = nearestPlacement(item, next);
      if (valid) moveTo(valid);
    }

    stage.addEventListener('change', event => {
      if (!event.target.matches('[data-reward-filter]')) return;
      ui.filter = event.target.value;
      effect('select');
      refresh('[data-reward-filter]', false);
    }, { signal });

    stage.addEventListener('click', event => {
      const dancer = event.target.closest('.reward-hero');
      if (dancer && !ui.edit) {
        const cheers = text().reward.cheers;
        ui.cheer = ((ui.cheer ?? -1) + 1) % cheers.length;
        effect('select');
        dancer.dataset.say = cheers[ui.cheer];
        dancer.classList.remove('dance');
        dancer.getBoundingClientRect();
        dancer.classList.add('dance');
        return;
      }
      const button = event.target.closest('button');
      const piece = button?.dataset.roomItem;
      if (piece) {
        if (performance.now() < blockClickUntil) return;
        if (edit(piece)) refresh('[data-reward-action="place"]');
        return;
      }
      const action = button?.dataset.rewardAction;
      const id = button?.dataset.rewardId;
      if (!action && ui.edit && field()?.contains(event.target) && performance.now() >= blockClickUntil) {
        moveTo(coordinates(event, field()));
        return;
      }
      switch (action) {
        case 'panel':
          ui.panel = id;
          ui.filter = 'all';
          ui.edit = null;
          ui.notice = null;
          effect(id === 'shop' ? 'shop' : 'select');
          refresh(`[data-reward-action="panel"][data-reward-id="${id}"]`, false);
          speak();
          break;
        case 'inspect': {
          ui.returnFocus = `[data-reward-key="item-${id}"]`;
          ui.dialog = { kind: 'shop', id, confirmation: { id, used: false } };
          ui.notice = null;
          effect(purchaseStatus(state, id) === 'insufficient' ? 'short' : 'confirm');
          refresh();
          break;
        }
        case 'try': {
          const item = rewardById[id];
          if (!isOwned(state.room, id) || !item.slot) break;
          ui.returnFocus = `[data-reward-key="item-${id}"]`;
          ui.preview = rewardEquipment(state.room.equipment, item.slot, id);
          ui.dialog = { kind: 'try', id };
          effect('select');
          refresh();
          break;
        }
        case 'close':
          closeDialog();
          break;
        case 'purchase':
          if (ui.dialog?.kind !== 'shop') break;
          saved(confirmPurchase(state, ui.dialog.confirmation, persist), 'bought', 'purchase');
          closeDialog();
          break;
        case 'wear':
          if (ui.dialog?.kind !== 'try') break;
          saved(equipReward(state, rewardById[ui.dialog.id].slot, ui.dialog.id, persist), 'equipped', 'equip');
          closeDialog();
          break;
        case 'original': {
          // Choosing the free hair accessory also takes off a conflicting hat.
          const slot = id === 'accessory' && state.room.equipment.hat ? 'hat' : id;
          saved(equipReward(state, slot, null, persist), 'equipped', 'equip');
          refresh(`[data-reward-action="original"][data-reward-id="${id}"]`);
          break;
        }
        case 'pet':
        case 'dismiss':
          saved(placeReward(state, id, action === 'pet' ? state.room.pets[id] ?? rewardById[id].position : null, persist), 'saved', 'equip');
          refresh(`[data-reward-key="item-${id}"]`);
          break;
        case 'pet-hello':
          greetPet(id, button);
          break;
        case 'edit':
          if (edit(id)) {
            effect('select');
            refresh('[data-reward-action="place"]');
            speak();
          }
          break;
        case 'nudge':
          if (ui.edit) step(id);
          break;
        case 'spot': {
          const item = rewardById[ui.edit.id];
          ui.edit.area = (ui.edit.area + 1) % item.areas.length;
          const [x, y, right, bottom] = roomAreas[item.areas[ui.edit.area]];
          moveTo([(x + right) / 2, (y + bottom) / 2]);
          break;
        }
        case 'cancel-edit':
          ui.edit = null;
          ui.notice = null;
          refresh('[data-reward-action="panel"][data-reward-id="room"]');
          break;
        case 'place':
          if (ui.edit?.valid) endEdit(placeReward(state, id, ui.edit.point, persist));
          break;
        case 'store':
          endEdit(placeReward(state, id, null, persist));
          break;
        case 'map':
          navigation.go(SCENE.MAP, { data: {} });
          break;
        case 'replay':
          if (beginJourney(state, persist, undefined, { morningScene: SCENE.TABLE })) {
            navigation.go(SCENE.TABLE, { data: { hero: { ...state.hero } } });
          } else announce('storage');
          break;
      }
    }, { signal });

    stage.addEventListener('cancel', event => {
      if (!event.target.classList.contains('reward-dialog')) return;
      event.preventDefault();
      closeDialog();
    }, { signal, capture: true });

    stage.addEventListener('pointerdown', event => {
      const piece = event.target.closest('[data-room-item]');
      if (!piece || !event.isPrimary || event.button !== 0) return;
      const target = field();
      drag = { id: event.pointerId, item: piece.dataset.roomItem, target, piece,
        start: [event.clientX, event.clientY], editing: false, previous: ui.edit };
      target.setPointerCapture(event.pointerId);
    }, { signal });

    stage.addEventListener('pointermove', event => {
      if (drag?.id !== event.pointerId) return;
      if (!drag.editing) {
        if (Math.hypot(event.clientX - drag.start[0], event.clientY - drag.start[1]) < 6) return;
        if (!edit(drag.item)) return;
        drag.editing = true;
        // Keep the captured field mounted while the pointer moves.
        const ghost = drag.piece.cloneNode(true);
        ghost.removeAttribute('data-room-item');
        ghost.setAttribute('aria-hidden', 'true');
        ghost.disabled = true;
        ghost.classList.add('reward-ghost');
        drag.target.querySelector('.reward-ghost')?.remove();
        drag.target.querySelector('.reward-zones')?.remove();
        drag.target.insertAdjacentHTML('afterbegin', rewardZones(rewardById[drag.item]));
        drag.piece.classList.add('moving');
        drag.target.append(ghost);
      }
      const point = coordinates(event, drag.target);
      const preview = nearestPlacement(rewardById[drag.item], point);
      updatePreview(preview ?? point, Boolean(preview));
    }, { signal });

    function endDrag(event, cancel = false) {
      if (!drag || (event && drag.id !== event.pointerId)) return;
      const ended = drag;
      drag = null;
      if (ended.target.hasPointerCapture(ended.id)) ended.target.releasePointerCapture(ended.id);
      if (!ended.editing) {
        if (!cancel && edit(ended.item)) refresh('[data-reward-action="place"]');
        blockClickUntil = performance.now() + 300;
        return;
      }
      blockClickUntil = performance.now() + 350;
      const destination = !cancel && event && nearestPlacement(rewardById[ended.item], coordinates(event, ended.target));
      if (destination) endEdit(placeReward(state, ended.item, destination, persist));
      else {
        ui.edit = ended.previous;
        ui.notice = cancel ? null : 'invalid';
        refresh();
      }
    }

    stage.addEventListener('pointerup', endDrag, { signal });
    stage.addEventListener('pointercancel', event => endDrag(event, true), { signal });
    stage.addEventListener('lostpointercapture', event => endDrag(event, true), { signal });
    window.addEventListener('resize', () => endDrag(null, true), { signal });
    stage.addEventListener('keydown', event => {
      if (!ui.edit || ui.dialog) return;
      const direction = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' }[event.key];
      if (!direction || !event.target.closest('.reward-edit-panel')) return;
      event.preventDefault();
      step(direction);
    }, { signal });

    ui.interrupt = () => endDrag(null, true);
    signal.addEventListener('abort', () => {
      clearTimeout(animationTimer);
      if (drag?.target.hasPointerCapture(drag.id)) drag.target.releasePointerCapture(drag.id);
      drag = null;
    }, { once: true });
  }

  navigation.register(SCENE.REWARD_ROOM, {
    layout: 'reward', track: 'reward', instruction: rewardInstruction,
    caption: (locale, data) => data.edit ? '' : rewardInstruction(locale, data),
    render(locale, data) {
      data.panel ??= 'room';
      data.filter ??= 'all';
      return rewardPanel(locale, data, state, assets);
    },
    renderArt: (locale, data) => rewardArtwork(locale, data, state, assets),
    repaint(data) {
      const dialog = stage.querySelector('.reward-dialog');
      if (data.dialog && dialog && !dialog.open) {
        dialog.showModal();
        dialog.querySelector('[data-reward-action="close"]').focus();
      }
      if (data.edit && !data.edit.valid) stage.querySelector('[data-reward-action="place"]')?.setAttribute('disabled', '');
    },
    interrupt: data => data.interrupt?.(),
    assetsReady({ signal }) {
      if (!signal.aborted) navigation.refresh();
    },
    enter,
  });

  return {
    resume() {
      return state.room.visited && !state.pe?.active && journeyComplete(state) &&
        navigation.go(SCENE.REWARD_ROOM, { data: {} });
    },
  };
}
