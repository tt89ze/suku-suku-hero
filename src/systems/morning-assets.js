import bedroom from '../art/morning/bedroom.webp?no-inline';
import bed from '../art/morning/bed.svg?no-inline';
import nightstand from '../art/morning/bedside-table.svg?no-inline';
import curtain from '../art/morning/curtain.svg?no-inline';
import clock from '../art/morning/alarm-clock.svg?no-inline';
import kitchen from '../art/morning/kitchen-doorway.webp?no-inline';
import mother from '../art/morning/mum.svg?no-inline';
import hand from '../art/morning/mums-waving-hand.svg?no-inline';
import father from '../art/morning/dad.svg?no-inline';
import dining from '../art/morning/dining-room.webp?no-inline';
import table from '../art/morning/dining-table.svg?no-inline';
import chair from '../art/morning/dining-chair.svg?no-inline';
import { SCENE } from '../scenes/navigation.js';

const svg = (id, url) => ({ id, url, type: 'svg' });
const mum = svg('mum', mother);
const mumHand = svg('mum-hand', hand);

export const morningAssets = {
  [SCENE.WAKE_UP]: [
    svg('bedroom', bedroom), svg('bed', bed), svg('nightstand', nightstand),
    svg('curtain', curtain), svg('alarm-clock', clock),
  ],
  [SCENE.MUM_CALLS]: [svg('kitchen-doorway', kitchen), mum, mumHand],
  [SCENE.TABLE]: [
    svg('dining-room', dining), mum, mumHand, svg('dad', father), svg('dining-table', table), svg('dining-chair', chair),
  ],
};
