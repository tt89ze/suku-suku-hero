import { SCENE } from '../scenes/navigation.js';

const files = import.meta.glob('../art/rewards/*.svg', {
  eager: true, query: '?url&no-inline', import: 'default',
});

export const rewardAssets = {
  [SCENE.REWARD_ROOM]: Object.entries(files).map(([path, url]) => ({
    id: 'reward-' + path.split('/').at(-1).slice(0, -4), url, type: 'svg',
  })),
};
