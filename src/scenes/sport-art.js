// Original court artwork for the football and basketball games, drawn on a 1000 x 600 canvas.
import { heroSvg } from '../characters/avatar.js';

export const ballStart = { x: 500, y: 520 };
export const keeperX = (time, hits) => 500 + Math.sin(time / (900 - hits * 90)) * 190;
export const hoopX = (time, hits) => 500 + (hits < 1 ? 0 : Math.sin(time / (1100 - hits * 90)) * (80 + hits * 25));

const keeper = { type: 'boy', skin: 2, hair: 1, hairColor: 0, style: 1, color: 0, accessory: 0, name: 2 };
const fan = (hero, x, y) => heroSvg(hero).replace('<svg ', `<svg x="${x}" y="${y}" width="90" height="130" `);
const fans = [
  { skin: 0, hair: 4, hairColor: 2, style: 2, color: 4, accessory: 3, name: 1 },
  { skin: 3, hair: 0, hairColor: 0, style: 1, color: 3, accessory: 0, name: 3 },
];

const footballBall = `<circle r="42" fill="#fff" stroke="#273a35" stroke-width="4"/>
  <path d="M0-16 15-5 9 13H-9l-6-18z" fill="#273a35"/>
  <path d="M0-16V-40M15-5 39-14M9 13 25 34M-9 13-25 34M-15-5-39-14" stroke="#273a35" stroke-width="4"/>`;
const basketBall = `<circle r="42" fill="#ec8a38" stroke="#5a3016" stroke-width="4"/>
  <path d="M-42 0H42M0-42V42M-29-30Q-2 0-29 30M29-30Q2 0 29 30" fill="none" stroke="#5a3016" stroke-width="3.5"/>`;

const cloud = (x, y) => `<path transform="translate(${x} ${y})" fill="#fff" opacity=".9" d="M0 40q-2-26 28-25 8-27 38-17 26-9 34 18 34-2 28 24z"/>`;
const bush = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#5d9a55" stroke="#35603a" stroke-width="4"><circle cx="0" cy="0" r="46"/><circle cx="52" cy="14" r="38"/><circle cx="-50" cy="18" r="34"/></g>`;

function footballScene() {
  const net = Array.from({ length: 17 }, (_, i) => `M${250 + i * 31.25} 140V360`).join('') +
    Array.from({ length: 8 }, (_, i) => `M250 ${140 + i * 31.4}H750`).join('');
  return `<rect width="1000" height="600" fill="#a9dcf0"/>${cloud(90, 40)}${cloud(760, 70)}
    <path d="M0 250h1000v90H0z" fill="#d98f6c"/>
    ${Array.from({ length: 34 }, (_, i) => `<circle cx="${15 + i * 30}" cy="${262 + (i % 3) * 14}" r="11" fill="${['#ffe18b', '#7fb7e8', '#f59a9a', '#b6e39b'][i % 4]}"/>`).join('')}
    <rect y="320" width="1000" height="280" fill="#6fb45c"/>
    ${[0, 1, 2, 3, 4].map(i => `<path d="M${i * 250 - 100} 600L${i * 140 + 150} 320h70L${i * 250 + 25} 600z" fill="#7cc268"/>`).join('')}
    <path d="M170 420h660M330 360l-60 130h460l-60-130" fill="none" stroke="#fff" stroke-width="6" opacity=".8"/>
    <g class="court-net"><path d="${net}" stroke="#fff" stroke-width="2" opacity=".75"/></g>
    <path d="M250 362V140h500v222" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round"/>
    ${fan(fans[0], 70, 330)}${fan(fans[1], 850, 330)}`;
}

function basketScene() {
  const bricks = Array.from({ length: 8 }, (_, row) => Array.from({ length: 12 }, (_, i) =>
    `<rect x="${i * 92 - (row % 2) * 46}" y="${150 + row * 40}" width="88" height="36" rx="5" fill="${(i + row) % 3 ? '#b8604a' : '#c66f55'}"/>`).join('')).join('');
  return `<rect width="1000" height="600" fill="#b9dcf2"/>${cloud(120, 30)}${cloud(720, 55)}
    <path d="M40 150V60h130v90M190 150V90h90v60M720 150V75h110v75M850 150V45h110v105" fill="#7c8fb5"/>
    <rect y="146" width="1000" height="330" fill="#8f4737"/>${bricks}
    ${bush(60, 185, 1.2)}${bush(940, 180, 1.35)}
    <rect y="455" width="1000" height="145" fill="#e0a566"/>
    <path d="M0 455h1000M280 600Q330 470 500 470t220 130" fill="none" stroke="#fff3da" stroke-width="7"/>
    ${fan(fans[0], 60, 370)}${fan(fans[1], 860, 370)}`;
}

// The hoop is drawn around x = 0 so it can slide from side to side.
const hoop = x => `<g class="hoop" transform="translate(${x} 0)">
  <rect x="-9" y="270" width="18" height="190" fill="#56606b"/>
  <rect x="-125" y="110" width="250" height="170" rx="8" fill="#fff8e6" stroke="#b5382c" stroke-width="12"/>
  <rect x="-52" y="175" width="104" height="72" fill="none" stroke="#b5382c" stroke-width="7"/>
</g>`;
const net = `<g class="court-net"><path d="M-55 250-36 335H36L55 250M-55 250 12 335M-28 250 36 335M0 250-36 335M28 250-22 335M55 250-12 335M-46 292H46" fill="none" stroke="#fff" stroke-width="5"/></g>
  <path d="M-62 250H62" stroke="#f0702a" stroke-width="13" stroke-linecap="round"/>`;

export function courtSvg(sport, data) {
  const football = sport === 'football';
  const x = football ? keeperX(data.clock, data.game.hits) : hoopX(data.clock, data.game.hits);
  const art = heroSvg(keeper).replace('<svg ', '<svg x="-75" y="178" width="150" height="200" ');
  return `<svg class="court" viewBox="0 0 1000 600" role="img" aria-label="${sport}">
    ${football ? footballScene() : basketScene()}
    ${football
      ? `<g class="keeper" transform="translate(${x} 0)">${art}
          <g fill="#ffe18b" stroke="#273a35" stroke-width="4"><circle cx="-60" cy="306" r="17"/><circle cx="60" cy="306" r="17"/></g></g>`
      : hoop(x)}
    <path class="court-aim" d="" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-dasharray="2 22"/>
    <ellipse cx="500" cy="564" rx="54" ry="12" fill="#000" opacity=".2"/>
    <g class="court-ball" transform="translate(${ballStart.x} ${ballStart.y})">${football ? footballBall : basketBall}</g>
    ${football ? '' : `<g class="hoop" transform="translate(${x} 0)">${net}</g>`}
  </svg>`;
}
