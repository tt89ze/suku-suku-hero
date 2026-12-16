import { SCENE } from './navigation.js';

export function morningLayout(id, width, height) {
  const compact = width / height < 1.4;
  if (id === SCENE.WAKE_UP) {
    const stand = { x: width * (compact ? .78 : .74), y: height * .79, size: Math.min(width * .24, height * .49) };
    const size = Math.min(width * .21, height * .27);
    const windowScale = Math.max(width / 960, height / 570);
    return {
      bed: { x: width * (compact ? .35 : .34), y: height * .73, size: Math.min(width * .68, height * 1.17) },
      stand,
      target: { x: stand.x, y: stand.y - stand.size * .25 - size * .39, size },
      hero: { x: width * (compact ? .32 : .29), y: height * .63, size: Math.min(width * .32, height * .35) },
      curtain: { left: width / 2 + (350 - 480) * windowScale, right: width / 2 + (605 - 480) * windowScale,
        y: height / 2 + (127 - 285) * windowScale, size: 88 * windowScale },
    };
  }
  if (id === SCENE.MUM_CALLS) {
    return { mum: { x: width * (compact ? .55 : .52), y: height * .55, size: Math.min(width * .63, height * .79) } };
  }

  const tableSize = Math.min(width * .89, height * 1.33);
  const parentSize = Math.min(width * .47, height * .64);
  const tableY = height * .71;
  return {
    table: { x: width / 2, y: tableY, size: tableSize },
    mum: { x: width / 2 - tableSize * .225, y: height * .48, size: parentSize },
    dad: { x: width / 2 + tableSize * .225, y: height * .48, size: parentSize },
    target: { x: width / 2, y: tableY - tableSize * .033, size: 64 },
  };
}
