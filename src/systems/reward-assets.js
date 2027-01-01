import { SCENE } from '../scenes/navigation.js';
import room from '../art/rewards/bedroom.webp?no-inline';

const files = import.meta.glob('../art/rewards/*.svg', {
  eager: true, query: '?url&no-inline', import: 'default',
});

export const rewardAssets = {
  // The room itself is a painted raster picture; everything placed in it stays vector.
  [SCENE.REWARD_ROOM]: Object.entries(files).map(([path, url]) => ({
    id: 'reward-' + path.split('/').at(-1).slice(0, -4), url: path.endsWith('/bedroom.svg') ? room : url, type: 'svg',
  })),
};
