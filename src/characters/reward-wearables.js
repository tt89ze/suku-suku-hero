export const outfits = {
  'ocean-jersey': { color: '#77b9e2', shirt: '<path d="M68 209q16-20 32-4t32-4m-64 17q16-20 32-4t32-4" fill="none" stroke="#fff4ce" stroke-width="4"/>', sleeve: '<path d="m45 124 41 8" fill="none" stroke="#fff4ce" stroke-width="5"/>' },
  'sunset-jacket': { color: '#e88978', shirt: '<path d="m77 168 23 18 23-18M100 186v50m-31-7h62m-56-24 12 6m38-6-12 6" fill="none" stroke="#ffe5a0" stroke-width="4"/>', sleeve: '<path d="m40 143 44 8" fill="none" stroke="#ffe5a0" stroke-width="6"/>' },
  sporty: { color: '#65c6b4', shirt: '<path fill="none" stroke="#fff4cd" stroke-width="5" d="m52 183 13 7m83-7-13 7m-60 37h50"/><path d="M96 177h8v47h-8z" fill="#2e8e7d"/>', sleeve: '<path d="m46 115 41 8m-43 2 42 8" stroke="#fff4cd" fill="none"/>' },
  casual: { color: '#bca1df', shirt: '<path d="M74 166q8 19 26 19t26-19l-13 3q-13 12-26 0z" fill="#8f71b9"/><path d="m85 208-5 16h40l-5-16z" fill="#a184c9"/><path d="M92 187v13m16-13v13" stroke="#fff4cd"/>', sleeve: '<path d="m36 155 52 8-1 13H33z" fill="#9174b7"/>' },
  adventure: { color: '#e3a65f', shirt: '<path d="M73 164l10 8-9 36-8 5 1-16-5 12-17-9 6-19zm54 0-10 8 9 36 8 5-1-16 5 12 17-9-6-19z" fill="#80ae9d"/><path d="M100 183v51" fill="none"/><path d="M75 202h18v18H75zm32 0h18v18h-18z" fill="#ffe0a2"/>', sleeveColor: '#80ae9d', sleeve: '<path d="m44 126 42 8-1 9-43-8z" fill="#e3a65f"/>' },
  superhero: { color: '#749ce8', cape: '<path d="M71 166Q56 168 43 193L19 245q40 0 65-18h32q30 20 66 18l-26-58q-11-23-29-21Z" fill="#ed846e"/>', shirt: '<path d="m100 182 6 10 12 2-8 8 2 12-12-5-12 5 2-12-8-8 12-2z" fill="#ffdb76"/><path d="M68 228h64" fill="none" stroke="#516bc0" stroke-width="5"/>', sleeve: '<path d="m36 156 52 7-1 13H33z" fill="#f5ca66"/>' },
};

export const headwear = {
  'leaf-clip': '<path d="M119 78q5-22 31-20-3 22-25 22z" fill="#9bd9a6"/><path d="m118 83 23-17" fill="none" stroke="#3f885e"/>',
  'sunshine-band': '<path d="M43 79Q94 32 153 71l2 10Q95 43 46 90z" fill="#fbc768"/><circle cx="136" cy="63" r="10" fill="#ffe28a"/><path d="M136 49v-5m14 9 4-4m-31 4-4-4" fill="none" stroke="#ed9c59"/>',
  'berry-beanie': '<circle cx="101" cy="24" r="12" fill="#ef99ae"/><path d="M45 78q0-41 30-48 49-15 72 19 8 12 8 29-53-12-110 0z" fill="#b96887"/><path d="M46 71q55-13 109 0l-2 13q-52-11-105 0z" fill="#df90a4"/><path d="m66 72 1 8m16-12 1 9m17-10v9m17-8-1 8m17-6-1 9" stroke="#a45375" fill="none"/>',
  'colour-clip': '<path d="m124 74 21-10" stroke="#f68985" stroke-width="9"/><path d="m128 72 13-6" stroke="#ffe281" stroke-width="3"/><circle cx="146" cy="64" r="4" fill="#80cdb6"/>',
  'rainbow-band': '<path d="M42 79Q96 28 154 68l1 12Q99 42 45 92z" fill="#f58b92"/><path d="M46 83Q99 35 151 73" fill="none" stroke="#ffe184" stroke-width="3"/><path d="M49 87Q100 43 152 77" fill="none" stroke="#75c4ae" stroke-width="2"/>',
  'star-clip': '<path d="m135 52 5 9 11 1-7 7 2 10-11-5-9 6 1-11-8-7 11-1z" fill="#ffd271"/>',
  'flower-clip': '<path d="M130 61q0-8 7-8 6 0 6 7 10-2 11 6 0 7-8 8 1 8-6 10-7 0-9-8-8 2-10-6-1-7 9-9Z" fill="#f897a5"/><circle cx="137" cy="68" r="4" fill="#ffdc7c"/>',
  'baseball-cap': '<path d="M43 77q-2-38 39-48 46-12 67 29l3 13-68 13Z" fill="#f58e7b"/><path d="M92 28Q72 42 73 74m-30 4q66-16 109-7 26 2 23 12-5 9-43 5l-44-5-39 4Z" fill="#f8ae98"/><circle cx="93" cy="28" r="4" fill="#fbc275"/>',
  'bucket-hat': '<path d="M55 69l11-36q35-16 75 0l9 36-20 18H76z" fill="#79c7ad"/><path d="M59 57q44 12 87 0l4 12q-48 16-95 0Z" fill="#ffe5a0"/><path d="M55 69q49 14 95 0l19 19q-13 15-67 7-51 7-70-7Z" fill="#a6dec9"/>',
  'hero-cap': '<path d="M45 76Q48 30 94 28q45-4 59 41l-19 16Z" fill="#83a7ea"/><path d="m100 39 5 8 10 1-7 7 2 10-10-4-9 4 1-10-7-7 10-1Z" fill="#ffdb76"/><path d="M46 76q66-12 107-7l17 15q-9 9-49 4l-64-4Z" fill="#576dc0"/>',
};

const girlOutfitPalettes = {
  'ocean-jersey': { color: '#729acb', trim: '#b8f0e2' },
  'sunset-jacket': { color: '#dc787f', trim: '#ffd4a0' },
  sporty: { color: '#8aabdf', trim: '#ebf8dc' },
  casual: { color: '#eaa28c', trim: '#fff1d9' },
  adventure: { color: '#b1a374', trim: '#def0cc', sleeveColor: '#8fbc9c' },
  superhero: { color: '#aa91de', trim: '#fff0a8' },
};

const girlShirt = '<path d="M73 164Q85 177 100 177T127 164L148 177L155 200L137 207L130 196Q125 213 134 237H66Q75 213 70 196L62 209L45 200L51 181Z"/>';

export function rewardOutfit(type, id) {
  const outfit = outfits[id];
  const palette = type === 'girl' && girlOutfitPalettes[id];
  if (!outfit || !palette) return outfit;
  return {
    ...outfit, color: palette.color, sleeveColor: palette.sleeveColor, body: girlShirt,
    shirt: `${outfit.shirt}<path d="M67 233q33 5 66 0" stroke="${palette.trim}" fill="none" stroke-width="3"/>`,
    sleeve: `${outfit.sleeve}<path d="m39 146 47 8" stroke="${palette.trim}" fill="none" stroke-width="3"/>`,
  };
}

const girlHeadwearPalettes = {
  'leaf-clip': ['#9bd9a6', '#81c5b8'],
  'sunshine-band': ['#fbc768', '#eb9f86'],
  'berry-beanie': ['#b96887', '#9066af'],
  'colour-clip': ['#f68985', '#ad8ed6'],
  'rainbow-band': ['#f58b92', '#a08bda'],
  'star-clip': ['#ffd271', '#f8ac8a'],
  'flower-clip': ['#f897a5', '#cab2ec'],
  'baseball-cap': ['#f58e7b', '#dc7f9b'],
  'bucket-hat': ['#79c7ad', '#8cb6db'],
  'hero-cap': ['#83a7ea', '#a595dc'],
};

export function rewardHeadwear(type, id) {
  const artwork = headwear[id];
  const palette = type === 'girl' && girlHeadwearPalettes[id];
  if (!artwork || !palette) return artwork;
  // Side clips sit on the opposite side to follow the Girl character's part.
  const placed = id.endsWith('-clip') ? 'translate(200 1) scale(-1 1)' : 'translate(4 3) scale(.96 1)';
  return `<g transform="${placed}">${artwork.replace(...palette)}</g>`;
}
