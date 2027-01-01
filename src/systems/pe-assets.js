import { SCENE } from '../scenes/navigation.js';
import playground from '../art/pe/playground.webp?no-inline';
import tree from '../art/pe/tree.svg?no-inline';
import cloud from '../art/pe/cloud.svg?no-inline';

export const peAssets = {
  [SCENE.PE]: Object.entries({ playground, tree, cloud }).map(([id, url]) => ({
    id: 'pe-' + id, url, type: 'svg',
  })),
};
