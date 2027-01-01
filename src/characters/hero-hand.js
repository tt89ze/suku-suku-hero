import { choices, creatorChoices } from './options.js';
import { clothingArtwork } from './clothing-artwork.js';
import { rewardOutfit } from './reward-wearables.js';

const sleeveDetails = [
  '<path d="m48 107 39 8" fill="none"/>',
  '<path d="m46 128 38 9-3 13-40-7z" fill="#fff2cf"/><circle cx="60" cy="139" r="4" fill="#fff2cf"/>',
  '<path d="M43 114q6 10 13 2 5 10 13 3 5 10 13 2" fill="none" stroke="#fff2cf"/>',
  '<path d="m51 117 33 7m-35 3 33 7" fill="none" stroke="#fff2cf"/>',
];

// The hero's own legs and shoes, as seen when looking down.
export function heroFeetSvg(hero) {
  const trousers = creatorChoices.pantsColor[hero.pantsColor ?? 3];
  const shoes = creatorChoices.shoesColor[hero.shoesColor ?? 0];
  const leg = x => `<path fill="${choices.skin[hero.skin]}" d="M${x} 0h34v62h-34z"/>
    <path fill="${trousers}" d="M${x - 3} 0h40v30h-40z"/>
    <ellipse cx="${x + 17}" cy="76" rx="29" ry="19" fill="${shoes}"/>
    <path d="M${x + 5} 70h24m-22 9h20" fill="none"/>`;
  return `<svg viewBox="0 0 160 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <g stroke="#273a35" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">${leg(30)}${leg(96)}</g></svg>`;
}

export function heroHandSvg(hero, { grip = false } = {}) {
  const outfit = rewardOutfit(hero.type, hero.equipment?.outfit);
  const clothing = clothingArtwork[hero.type] ?? (hero.shirt !== undefined ? clothingArtwork.boy : null);
  const garment = clothing?.shirts[hero.shirt ?? hero.style];
  return `<svg viewBox="0 0 142 176" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <g stroke="#273a35" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
      ${grip ? `
        <path d="M72 23 85 80" stroke="#294d46" stroke-width="16"/>
        <path d="M72 23 79 52" stroke="#83b9a0" stroke-width="7"/>
        <path fill="${choices.skin[hero.skin]}" d="M50 110l2-16Q31 83 31 66q0-10 9-10-2-13 9-14 4-10 14-8 10-3 17 7l10 27q4 18-15 28l9 17z"/>
        <path d="m41 57 10 14m-1-28 11 17m2-25 9 19m0 12-10 11" fill="none" opacity=".52"/>
      ` : '<path fill="' + choices.skin[hero.skin] + '" d="M53 115 50 92Q28 76 20 60t1-18q7-2 19 12L28 21q-4-12 2-15 7-3 11 8l11 26-4-29q-2-11 4-11 8-1 10 11l7 26V15q0-9 6-9 7 1 7 11l2 22 6-12q5-9 11-6 5 4 1 13L92 66q0 19-13 29l2 24z"/>'}
      <path fill="${outfit?.sleeveColor ?? outfit?.color ?? creatorChoices.shirtColor[hero.shirtColor ?? hero.color]}" d="m49 101 43 7-4 68H33z"/>
      ${outfit?.sleeve ?? garment?.sleeve ?? sleeveDetails[hero.style]}
    </g></svg>`;
}
