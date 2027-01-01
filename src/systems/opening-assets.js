import garden from '../art/garden.webp?no-inline';
import plate from '../art/plate.svg?no-inline';
import studio from '../art/studio.webp?no-inline';
import { SCENE } from '../scenes/navigation.js';

export const openingAssets = {
  [SCENE.TITLE]: [
    { id: 'title-garden', type: 'svg', url: garden },
    { id: 'healthy-plate', type: 'svg', url: plate },
  ],
  [SCENE.CREATOR]: [{ id: 'creator-studio', type: 'svg', url: studio }],
};
