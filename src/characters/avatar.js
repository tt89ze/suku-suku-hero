import { choices, creatorChoices, defaultClothes } from './options.js';
import { clothingArtwork } from './clothing-artwork.js';
import { rewardHeadwear, rewardOutfit } from './reward-wearables.js';
import { typeArtwork } from './type-artwork.js';

const stroke = '#273a35';
const hairFront = [
  '<path d="M55 113Q37 89 51 67Q50 47 73 44Q89 33 113 42Q144 39 151 65Q166 75 148 114L139 86Q123 89 116 72Q101 91 64 87Z"/>',
  '<path d="M53 115Q34 100 42 74Q41 55 60 47Q76 31 103 37Q119 28 132 39Q155 43 156 65Q169 85 148 111L140 83Q115 91 101 64Q89 87 60 92Z"/>',
  '<path d="M54 116Q36 106 40 78Q43 39 87 36Q137 29 155 67Q166 95 146 119L140 86Q106 87 93 71Q81 88 60 87Z"/>',
  '<path d="M51 115Q35 112 38 96Q28 86 40 74Q34 57 52 53Q56 36 77 39Q91 27 105 37Q123 27 135 42Q154 41 154 62Q170 67 161 83Q169 98 148 116L140 88Q127 92 117 79Q100 91 90 77Q74 95 61 86Z"/>',
  '<path d="M51 112Q32 92 42 70Q53 35 100 37Q149 35 160 74Q169 99 146 115L138 88Q117 82 100 62Q83 84 62 88Z"/>',
  '<path d="M52 114Q32 87 52 60Q67 39 100 39Q137 38 151 65Q164 83 149 114L140 83Q117 79 104 66Q88 82 60 89Z"/>',
];

const hairBack = [
  '', '', '<path d="M40 84Q42 45 99 45Q152 42 158 88L165 145Q151 156 127 149H69Q45 155 33 145Z"/>',
  '', '<path d="M51 78C17 99 14 49 36 43C59 34 73 54 51 78ZM149 78C180 99 186 50 165 43C141 34 127 54 149 78Z"/>',
  '<circle cx="102" cy="39" r="24"/>',
];

const shirt = [
  '<path d="M73 164Q85 177 100 177T127 164L148 177L155 200L137 207L133 197L134 237H66L67 197L62 209L45 200L51 181Z"/>',
  '<path fill="#fff2cf" d="M73 164Q91 179 100 178Q113 177 127 164L149 178L156 200L137 209L132 199L134 237H66L67 199L61 209L44 200L51 181Z"/><path d="M73 164l12 5v26h30v-26l12-5 3 32 4 41H66l4-41z"/><path fill="none" d="M92 207h16v11H92z"/>',
  '<path d="M73 164Q86 177 100 177T127 164L148 177L153 194L137 202L128 191L123 211L143 246H57L77 211L72 191L63 203L47 195L51 180Z"/><path d="M78 209h44"/>',
  '<path d="M71 166Q88 182 100 182T129 166L148 179L154 200L137 207L132 195L134 237H66L68 195L61 207L45 200L51 179Z"/><path fill="none" stroke="#fff8e6" d="m54 184 12 6m80-6-12 6m-67 34h66"/>',
];

const accessories = [
  '', '<path fill="none" d="M97 111h6m-45-2 5 2m74 0 5-2"/><rect x="62" y="103" width="35" height="24" rx="9" fill="#fff" fill-opacity=".14"/><rect x="103" y="103" width="35" height="24" rx="9" fill="#fff" fill-opacity=".14"/>',
  '<path fill="#f08489" d="M45 77Q96 33 151 70l3 12Q102 48 46 89z"/>',
  '<path fill="#ffe481" d="m126 59 5 7 9 1-5 7 1 9-8-4-8 4 1-9-6-6 9-2z"/>',
];

export function wearableThumbnail(type, slot, id) {
  const outfit = slot === 'outfit' ? rewardOutfit(type, id) : undefined;
  let viewBox = '28 8 154 96';
  if (outfit) viewBox = outfit.cape ? '12 152 176 102' : '36 155 128 91';
  else if (id.endsWith('-clip')) viewBox = type === 'girl' ? '40 45 52 49' : '108 45 52 49';
  const wearable = outfit
    ? `${outfit.cape ?? ''}<g fill="${outfit.color}">${outfit.body ?? shirt[0]}${outfit.shirt}</g>`
    : rewardHeadwear(type, id);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" aria-hidden="true">
    <g stroke="${stroke}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">${wearable}</g>
  </svg>`;
}

// A soft round tummy: filled without an outline, with one curve underneath.
function belly(plump, fill) {
  const rx = 24 + 16 * plump, ry = 10 + 14 * plump;
  return `<g data-hero-layer="belly"><ellipse fill="${fill}" stroke="none" cx="100" cy="216" rx="${rx}" ry="${ry}"/><path fill="none" d="M${100 - rx} 216a${rx} ${ry} 0 0 0 ${2 * rx} 0"/></g>`;
}

export function heroSvg(hero, { mascot = false, icon = false, plump = 0 } = {}) {
  // plump (0 to 1) makes the body rounder after many "sometimes" foods.
  const wide = amount => (plump ? `<g transform="matrix(${1 + plump * amount} 0 0 1 ${-100 * plump * amount} 0)">` : '<g>');
  const skin = choices.skin[hero.skin];
  const hair = choices.hairColor[hero.hairColor];
  const variant = typeArtwork[hero.type];
  const hairLayer = variant?.hair[hero.hair];
  const clothing = clothingArtwork[hero.type] ?? (hero.shirt !== undefined ? clothingArtwork.boy : null);
  const garment = clothing?.shirts[hero.shirt ?? hero.style];
  const color = creatorChoices.shirtColor[hero.shirtColor ?? hero.color];
  const outfit = rewardOutfit(hero.type, hero.equipment?.outfit);
  const hat = rewardHeadwear(hero.type, hero.equipment?.hat);
  const head = hat ?? rewardHeadwear(hero.type, hero.equipment?.accessory);
  const extra = clothing?.extras[hero.extra];
  const bodyExtra = clothing?.bodyExtra === hero.extra && extra !== undefined;
  const watch = hero.type === 'boy' && hero.extra === 3 ? extra : '';
  const hand = `<path${watch ? '' : ' class="hero-wave"'} fill="${skin}" d="M145 186q11 1 19 11l8-13q5-11 13-7 7 4 2 16l-10 22q-4 10-14 8l-24-17z"/>`;
  const face = hero.type === 'girl'
    ? 'M52 91q0-45 48-45t48 45v24q0 30-21 40-12 9-27 9t-27-9q-21-10-21-40z'
    : 'M55 84q0-39 45-39t45 39v32q0 44-45 44t-45-44z';
  const art = mascot
    ? '<path fill="#f48d70" d="M68 163Q44 167 32 199T9 241Q41 253 75 226H132Q169 258 191 241Q173 216 160 197T132 163Z"/>'
    : '<ellipse cx="100" cy="285" rx="64" ry="8" fill="#406a4f" opacity=".15" stroke="none"/>';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${icon ? '24 24 152 145' : '0 12 200 289'}"${plump && !icon ? ' overflow="visible"' : ''} aria-hidden="true">
    <g stroke="${stroke}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">
      ${art}
      ${wide(0.8)}
      ${outfit?.cape ?? ''}
      <path fill="${skin}" d="${clothing ? 'm74 247 3 27h17l2-27zm30 0 2 27h17l3-27z' : 'm75 257 2 17h17l1-17zm30 0 1 17h17l2-17z'}"/>
      <g data-hero-layer="pants" fill="${creatorChoices.pantsColor[hero.pantsColor ?? defaultClothes.pantsColor]}">${clothing?.pants[hero.pants ?? defaultClothes.pants] ?? '<path d="M67 224h66l-4 33H105l-5-15-5 15H72z"/>'}</g>
      <g data-hero-layer="shoes" fill="${creatorChoices.shoesColor[hero.shoesColor ?? defaultClothes.shoesColor]}">${clothing?.shoes[hero.shoes ?? defaultClothes.shoes] ?? '<path d="M77 270q8 6 17 0l2 15H62q-3-11 15-15zm46 0q-8 6-17 0l-2 15h34q3-11-15-15z"/>'}</g>
      <path fill="${skin}" d="M54 185q-13 5-21 18l-11-8q-10-4-12 5-2 8 8 17 11 13 21 8 12-4 23-20z"/>
      ${watch ? `<g class="hero-wave">${hand}${watch}</g>` : hand}
      <path fill="${skin}" d="M89 147h22l2 17 13 5-26 19-26-19 13-5z"/>
      <g data-hero-layer="outfit" fill="${outfit?.color ?? color}">${outfit ? outfit.body ?? shirt[0] : garment?.body ?? shirt[hero.style]}${outfit?.shirt ?? ''}</g>
      ${plump ? belly(plump, outfit?.color ?? color) : ''}
      <g data-hero-layer="extra-body">${bodyExtra ? extra : ''}</g>
      </g>
      ${wide(0.3)}
      ${mascot ? '<path fill="#ffdc75" d="m101 190 4 8 9 1-7 6 2 9-8-4-8 4 2-9-7-6 9-1z"/>' : ''}
      <g data-hero-layer="hair-back" fill="${hair}">${hat && hero.hair === 5 ? '' : hairLayer ? hairLayer.back ?? '' : hairBack[hero.hair]}</g>
      <path fill="${skin}" d="M54 101q-15-6-15 9 0 13 18 16m89-25q15-6 15 9 0 13-18 16"/>
      <path fill="${skin}" d="${face}"/>
      <g data-hero-layer="hair-front" fill="${hair}">${hairLayer?.front ?? hairFront[hero.hair]}</g>
      ${variant ? `<path d="${hero.type === 'girl' ? 'M73 98q7-5 14 0m26 0q7-5 14 0' : 'm73 98 14-2m26 0 14 2'}" fill="none" opacity=".8" stroke-width="2.5"/>` : ''}
      <g class="hero-eyes" fill="${stroke}" stroke="none"><ellipse cx="80" cy="109" rx="4" ry="6"/><ellipse cx="120" cy="109" rx="4" ry="6"/></g>
      <g fill="#f18a80" opacity=".56" stroke="none"><ellipse cx="69" cy="124" rx="7" ry="4"/><ellipse cx="131" cy="124" rx="7" ry="4"/></g>
      <path class="hero-mouth" fill="#693b3c" d="M91 130q9 3 18 0-1 11-9 12t-9-12z" stroke-width="2.4"/>
      <g data-hero-layer="accessory">${head ?? (bodyExtra || watch ? '' : extra ?? variant?.legacyExtras[hero.accessory] ?? accessories[hero.accessory])}</g>
      </g>
    </g>
  </svg>`;
}

