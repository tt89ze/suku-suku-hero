export const SCENE = Object.freeze({
  TITLE: 'S0',
  CREATOR: 'S1',
  WAKE_UP: 'S2',
  MUM_CALLS: 'S3',
  TABLE: 'S4',
  BREAKFAST: 'S5',
  BREAKFAST_REMINDER: 'S6',
  BREAKFAST_RECOVERY: 'S7',
  BREAKFAST_RESULTS: 'S8',
  CLASSROOM: 'S9',
  CLASSROOM_HINT: 'S10',
  CLASSROOM_EXPLANATION: 'S11',
  PE: 'S12',
  REWARD_ROOM: 'S13',
  MAP: 'S14',
  MARKET: 'S15',
  PLATE: 'S16',
  MEMORY: 'S17',
  SPORT: 'S18',
});

export function createSceneNavigator({ beforeLeave, render, afterEnter }) {
  const registered = new Map();
  let current;

  return {
    register(id, scene) {
      if (registered.has(id)) throw new Error(`Scene already registered: ${id}`);
      registered.set(id, scene);
    },
    go(id, { data, announce = true, restart = false } = {}) {
      const scene = registered.get(id);
      if (!scene || (current?.id === id && !restart)) return false;

      if (current) {
        beforeLeave(current, { id, scene });
        current.lifetime.abort();
      }
      current = { id, scene, data, lifetime: new AbortController() };
      render(current);
      scene.enter?.({ data, signal: current.lifetime.signal });
      afterEnter(current, { announce });
      return true;
    },
    refresh() {
      if (current) render(current);
    },
    get current() { return current; },
  };
}
