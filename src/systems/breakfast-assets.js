import { SCENE } from '../scenes/navigation.js';
import { foods } from '../data/breakfast-foods.js';
import { morningAssets } from './morning-assets.js';

const illustrations = import.meta.glob('../art/breakfast/*.svg', { eager: true, query: '?no-inline', import: 'default' });
const svg = id => ({ id, type: 'svg', url: illustrations[`../art/breakfast/${id}.svg`] });

export const breakfastAssets = {
  [SCENE.BREAKFAST]: [...morningAssets[SCENE.TABLE], svg('breakfast-plate'), svg('broccoli-cue'), ...foods.map(item => svg(item.illustration))],
};
