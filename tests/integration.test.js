import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSceneNavigator, SCENE } from '../src/scenes/navigation.js';
import { createAssetLoader } from '../src/systems/assets.js';

test('scene navigation orders cleanup, render, entry and transition', () => {
  const calls = [];
  const navigation = createSceneNavigator({
    beforeLeave: ({ id }) => calls.push(`leave ${id}`),
    render: ({ id }) => calls.push(`render ${id}`),
    afterEnter: ({ id }) => calls.push(`transition ${id}`),
  });
  navigation.register(SCENE.TITLE, {
    enter({ signal }) {
      calls.push('enter S0');
      signal.addEventListener('abort', () => calls.push('cleanup S0'), { once: true });
    },
  });
  navigation.register(SCENE.CREATOR, {
    enter({ data }) { calls.push(data.message); },
  });
  navigation.go(SCENE.TITLE);
  assert.equal(navigation.go(SCENE.TITLE), false);
  navigation.refresh();
  navigation.go(SCENE.CREATOR, { data: { message: 'enter S1' } });
  assert.equal(navigation.go(SCENE.WAKE_UP), false);
  assert.equal(navigation.current.id, SCENE.CREATOR);
  assert.deepEqual(calls, [
    'render S0', 'enter S0', 'transition S0', 'render S0',
    'leave S0', 'cleanup S0', 'render S1', 'enter S1', 'transition S1',
  ]);
});

test('asset requests are shared across visits and report progress for each call', async () => {
  const garden = { id: 'garden', type: 'image', url: '/garden.svg' };
  let reads = 0;
  const assets = createAssetLoader({ S0: [garden] }, async asset => {
    reads++;
    return asset.url;
  });
  const progress = [];
  const [first, second] = await Promise.all([
    assets.load('S0', (...step) => progress.push(step)),
    assets.load('S0'),
  ]);
  await assets.load('S0');
  assert.equal(reads, 1);
  assert.equal(assets.get('garden'), '/garden.svg');
  assert.equal(second[0], first[0]);
  assert.deepEqual(progress, [[0, 1], [1, 1]]);
});

test('a missing asset leaves the rest usable and can be retried', async () => {
  const garden = { id: 'garden', type: 'svg', url: '/garden.svg' };
  const sound = { id: 'sound', type: 'audio', url: '/sound.wav' };
  let unavailable = true;
  const assets = createAssetLoader({ S0: [garden, sound] }, async ({ id }) => {
    if (id === 'sound' && unavailable) throw new Error('Missing audio');
    return id;
  });
  const [picture, failed] = await assets.load('S0');
  assert.equal(picture.value, 'garden');
  assert.match(failed.error.message, /Missing audio/);
  assert.equal(assets.get('sound'), undefined);
  unavailable = false;
  assert.equal((await assets.load('S0'))[1].value, 'sound');
});

test('duplicate asset IDs are rejected at registration', () => {
  const one = { id: 'same', type: 'svg', url: '/first.svg' };
  const two = { id: 'same', type: 'svg', url: '/second.svg' };
  assert.throws(() => createAssetLoader({ S0: [one], S1: [two] }), /already registered/);
});
