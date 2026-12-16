const shape = {
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  back: '<path d="M20 12H5m6-6-6 6 6 6"/>',
  play: '<path d="m9 5 11 7-11 7z" fill="currentColor"/>',
  speaker: '<path d="M4 9h4l5-4v14l-5-4H4zm12 0c2 2 2 4 0 6m2-8c4 3 4 7 0 10"/>',
  music: '<path d="M10 17V5l10-2v12M10 8l10-2"/><ellipse cx="7" cy="17" rx="3" ry="2"/><ellipse cx="17" cy="15" rx="3" ry="2"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="m10 3-.8 2.7-2 .9-2.5-1.2-2 3.2 2 1.9v3l-2 1.9 2 3.2 2.5-1.2 2 .9.8 2.7h4l.8-2.7 2-.9 2.5 1.2 2-3.2-2-1.9v-3l2-1.9-2-3.2-2.5 1.2-2-.9L14 3z"/>',
  check: '<path d="m5 12 4 4 10-10"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  alarm: '<circle cx="12" cy="13" r="7"/><path d="M12 9v4l3 2M4 5l4-3m8 0 4 3M7 19l-2 3m12-3 2 3"/>',
  star: '<path d="m12 2 3 6.5 7 1-5 5 1 7.2-6-3.4-6.4 3.4L7 14.5l-5-5 7-1z"/>',
  pause: '<path d="M8 5v14m8-14v14" stroke-width="3"/>',
  jump: '<path d="M12 20V4m-6 6 6-6 6 6M5 20h14"/>',
  leaf: '<path d="M5 19c1-6 5-10 12-13M7 15C5 7 14 4 20 4c0 7-4 14-11 14"/>',
  heart: '<path d="M12 21 4 13Q0 8 4 5q4-3 8 2 4-5 8-2 4 3 0 8Z"/>',
  'reward-room': '<path d="m3 11 9-7 9 7m-2-1v10H5V10m5 10v-6h4v6"/>',
  'reward-shop': '<path d="M5 9h14l1 11H4zm4 1V7a3 3 0 0 1 6 0v3"/>',
  'reward-items': '<path d="M4 10h16v10H4zm-1-4h18v4H3zm9 8h4"/>',
  'reward-wardrobe': '<path d="m9 5-3 1-4 5 5 3 2-2v8h6v-8l2 2 5-3-4-5-3-1a3 3 0 0 1-6 0Z"/>',
};

export function icon(name) {
  return `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shape[name]}</svg>`;
}
