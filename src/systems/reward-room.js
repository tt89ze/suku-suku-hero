import { rewardById, rewards, roomAreas } from '../data/rewards.js';
import { starBalance } from './pe.js';

export function emptyRoom() {
  return { owned: {}, equipment: {}, placed: {}, pets: {}, visited: false };
}

export function placement(item, point) {
  if (!item?.areas || !Array.isArray(point) || point.length !== 2 || !point.every(Number.isFinite)) return;
  const [x, y] = point.map(value => Math.round(value * 1000) / 1000);
  if (point.some(value => value < 0 || value > 1)) return;
  if (item.areas.some(area => {
    const [left, top, right, bottom] = roomAreas[area];
    return x >= left && x <= right && y >= top && y <= bottom;
  })) return [x, y];
}

export function nearestPlacement(item, point) {
  if (!item?.areas || !Array.isArray(point) || !point.every(Number.isFinite)) return;
  const [x, y] = point;
  const options = item.areas.map(area => {
    const [left, top, right, bottom] = roomAreas[area];
    return [Math.max(left, Math.min(right, x)), Math.max(top, Math.min(bottom, y))];
  });
  const distance = ([a, b]) => (a - x) ** 2 + (b - y) ** 2;
  const nearest = options.reduce((best, option) => distance(option) < distance(best) ? option : best);
  return distance(nearest) <= .055 ** 2 ? placement(item, nearest) : undefined;
}

export function isOwned(room, id) {
  return Object.hasOwn(room.owned, id);
}

export function restoreRoom(raw) {
  const room = emptyRoom();
  for (const item of rewards) {
    const paid = raw?.owned?.[item.id];
    if (!Number.isSafeInteger(paid) || paid <= 0) continue;
    room.owned[item.id] = paid;
    if (item.slot && raw.equipment?.[item.slot] === item.id) room.equipment[item.slot] = item.id;
    if (item.type === 'pet') {
      const point = placement(item, raw.pets?.[item.id]) ?? (raw.pets == null && raw.pet === item.id ? item.position : undefined);
      if (point) room.pets[item.id] = point;
    } else {
      const point = placement(item, raw.placed?.[item.id]);
      if (point) room.placed[item.id] = point;
    }
  }
  if (room.equipment.hat) delete room.equipment.accessory;
  room.visited = raw?.visited === true;
  return room;
}

export function purchaseStatus(state, id) {
  const item = Object.hasOwn(rewardById, id) ? rewardById[id] : undefined;
  if (!item || !Number.isSafeInteger(item.price) || item.price <= 0) return 'invalid';
  if (isOwned(state.room, id)) return 'owned';
  return starBalance(state) < item.price ? 'insufficient' : 'available';
}

function commit(state, room, persist) {
  const hero = { ...state.hero, equipment: { ...room.equipment } };
  if (!persist({ ...state, room, hero })) return 'storage';
  state.room = room;
  state.hero = hero;
  return 'saved';
}

export function confirmPurchase(state, confirmation, persist) {
  if (!confirmation || confirmation.used) return 'invalid';
  confirmation.used = true;
  const { id } = confirmation;
  const status = purchaseStatus(state, id);
  if (status !== 'available') return status;
  return commit(state, { ...state.room, owned: { ...state.room.owned, [id]: rewardById[id].price } }, persist);
}

export function rewardEquipment(current, slot, id) {
  const equipment = { ...current };
  if (id) {
    equipment[slot] = id;
    if (slot === 'accessory') delete equipment.hat;
    if (slot === 'hat') delete equipment.accessory;
  } else delete equipment[slot];
  return equipment;
}

export function equipReward(state, slot, id, persist) {
  if (!['outfit', 'accessory', 'hat'].includes(slot) ||
    (id && (!isOwned(state.room, id) || rewardById[id].slot !== slot))) return 'invalid';
  const equipment = rewardEquipment(state.room.equipment, slot, id);
  return commit(state, { ...state.room, equipment }, persist);
}

export function placeReward(state, id, point, persist) {
  const item = rewardById[id];
  if (!isOwned(state.room, id) || !item?.areas) return 'invalid';
  const collection = item.type === 'pet' ? 'pets' : 'placed';
  const placed = { ...state.room[collection] };
  if (point === null) delete placed[id];
  else {
    const valid = placement(item, point);
    if (!valid) return 'invalid';
    placed[id] = valid;
  }
  return commit(state, { ...state.room, [collection]: placed }, persist);
}
