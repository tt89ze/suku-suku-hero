import garden from '../art/garden.svg?no-inline';
import plate from '../art/plate.svg?no-inline';
import studio from '../art/studio.svg?no-inline';
import { SCENE } from '../scenes/navigation.js';

export const openingAssets = {
  [SCENE.TITLE]: [
    { id: 'title-garden', type: 'svg', url: garden },
    { id: 'healthy-plate', type: 'svg', url: plate },
  ],
  [SCENE.CREATOR]: [{ id: 'creator-studio', type: 'svg', url: studio }],
};
