// Original scenery for the winding road map, in a wide version and a tall version.
export const mapStops = {
  wide: [[105, 445], [305, 385], [230, 205], [465, 130], [670, 345], [880, 190]],
  tall: [[420, 900], [175, 765], [420, 625], [180, 465], [420, 310], [210, 150]],
};
export const mapSize = { wide: [1000, 560], tall: [600, 1000] };

// A smooth road through every stop (Catmull-Rom curve written as Bezier segments).
function road(points) {
  const all = [points[0], ...points, points.at(-1)];
  return points.slice(1).reduce((path, _, i) => {
    const [a, b, c, d] = all.slice(i, i + 4);
    return `${path}C${b[0] + (c[0] - a[0]) / 6} ${b[1] + (c[1] - a[1]) / 6} ${c[0] - (d[0] - b[0]) / 6} ${c[1] - (d[1] - b[1]) / 6} ${c[0]} ${c[1]}`;
  }, `M${points[0][0]} ${points[0][1]}`);
}

const tree = ([x, y]) => `<g transform="translate(${x} ${y})">
  <ellipse cy="26" rx="22" ry="7" fill="#000" opacity=".13"/><rect x="-5" y="8" width="10" height="18" fill="#8a5a36"/>
  <path d="M0-42 24-6H12L30 18H-30L-12-6h-12z" fill="#2f8f55" stroke="#1f5d3b" stroke-width="3" stroke-linejoin="round"/></g>`;
const bush = ([x, y]) => `<g transform="translate(${x} ${y})" fill="#55a84f" stroke="#2f6b38" stroke-width="3"><circle cx="-16" cy="6" r="15"/><circle cx="16" cy="6" r="15"/><circle r="21"/></g>`;
const flower = ([x, y]) => `<g transform="translate(${x} ${y})" fill="#fff3a8"><circle cx="-5" r="5"/><circle cx="5" r="5"/><circle cy="-5" r="5"/><circle cy="5" r="5"/><circle r="4" fill="#f08a4b"/></g>`;
const house = ([x, y], roof) => `<g transform="translate(${x} ${y})" stroke="#5a3d28" stroke-width="3" stroke-linejoin="round">
  <ellipse cy="42" rx="58" ry="10" fill="#000" opacity=".13" stroke="none"/><path d="M-40-5h80v46h-80z" fill="#f7dfb0"/>
  <path d="M-52-2 0-44 52-2z" fill="${roof}"/><path d="M-10 41V14h20v27" fill="#9b613f"/><path d="M-32 8h15v13h-15zM17 8h15v13H17z" fill="#9fd3e8"/></g>`;
const bridge = ([x, y], angle) => `<g transform="translate(${x} ${y}) rotate(${angle})" stroke="#5a3d28" stroke-width="3">
  <rect x="-50" y="-27" width="100" height="54" rx="8" fill="#b9814f"/>
  ${[-30, -10, 10, 30].map(line => `<path d="M${line}-27v54"/>`).join('')}
  <path d="M-52-29H52M-52 29H52" stroke-width="8" stroke-linecap="round"/></g>`;

const scenery = {
  wide: {
    river: 'M620-20C520 90 640 170 560 245S500 410 590 580',
    bridge: [[562, 233], 48],
    trees: [[40, 90], [95, 70], [150, 100], [60, 160], [345, 60], [290, 80], [935, 380], [885, 420], [950, 450], [760, 70], [815, 55], [390, 470], [440, 500], [60, 300], [780, 500], [725, 480]],
    bushes: [[200, 520], [330, 270], [545, 520], [760, 220], [960, 300], [120, 250], [690, 150]],
    flowers: [[180, 340], [400, 320], [500, 420], [720, 260], [830, 320], [260, 130], [930, 90], [300, 490]],
    houses: [[[70, 515], '#e07a5f'], [[915, 85], '#5f8fd0']],
  },
  tall: {
    river: 'M-20 500C110 470 190 590 300 545S500 480 620 540',
    bridge: [[300, 545], 30],
    trees: [[60, 90], [110, 60], [525, 80], [480, 180], [545, 230], [70, 330], [50, 620], [100, 650], [540, 720], [500, 760], [80, 900], [140, 940], [530, 440], [330, 230]],
    bushes: [[300, 60], [90, 220], [540, 600], [300, 720], [60, 520], [530, 880], [290, 870]],
    flowers: [[230, 330], [340, 420], [120, 560], [330, 780], [480, 520], [220, 680], [450, 70], [230, 940]],
    houses: [[[520, 945], '#e07a5f'], [[370, 100], '#5f8fd0']],
  },
};

export function mapArt(shape) {
  const [width, height] = mapSize[shape];
  const stops = mapStops[shape];
  const art = scenery[shape];
  const path = road([[stops[0][0], stops[0][1] + 60], ...stops]);
  return `<svg class="map-art ${shape}" viewBox="0 0 ${width} ${height}"${shape === 'tall' ? ' preserveAspectRatio="none"' : ''} aria-hidden="true">
    <rect width="${width}" height="${height}" fill="#8fd06a"/>
    <path d="M0 ${height * .3}q${width * .3}-70 ${width * .55} 10t${width * .45}-30V0H0z" fill="#82c65f"/>
    <path d="${art.river}" fill="none" stroke="#e9d9a0" stroke-width="66"/>
    <path d="${art.river}" fill="none" stroke="#3fb9dc" stroke-width="52"/>
    <path d="${art.river}" fill="none" stroke="#bdeaf5" stroke-width="5" stroke-dasharray="26 40"/>
    <path d="${path}" fill="none" stroke="#c99a55" stroke-width="50" stroke-linecap="round"/>
    <path d="${path}" fill="none" stroke="#f1d08a" stroke-width="38" stroke-linecap="round"/>
    <path d="${path}" fill="none" stroke="#fff4cf" stroke-width="5" stroke-dasharray="4 22" stroke-linecap="round"/>
    ${bridge(...art.bridge)}
    ${art.flowers.map(flower).join('')}${art.bushes.map(bush).join('')}${art.trees.map(tree).join('')}
    ${art.houses.map(([at, roof]) => house(at, roof)).join('')}
  </svg>`;
}
