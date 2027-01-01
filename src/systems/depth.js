// Gives the flat artwork and screens a sense of depth: lit shapes, scene transitions, tilt and confetti.
const NS = 'http://www.w3.org/2000/svg';
const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

const mix = (color, target, amount) => {
  const full = color.length === 4 ? color.slice(1).replace(/./g, '$&$&') : color.slice(1);
  return '#' + [0, 2, 4].map(i => {
    const value = parseInt(full.slice(i, i + 2), 16);
    return Math.round(value + (target - value) * amount).toString(16).padStart(2, '0');
  }).join('');
};

const isLight = color => {
  const full = mix(color, 0, 0);
  return parseInt(full.slice(1, 3), 16) > 220 && parseInt(full.slice(3, 5), 16) > 210;
};

export function installDepth({ stage }) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  // One shared, always rendered set of gradients that every inline drawing can point at.
  const holder = document.createElementNS(NS, 'svg');
  holder.setAttribute('aria-hidden', 'true');
  holder.setAttribute('class', 'depth-paint');
  const defs = holder.appendChild(document.createElementNS(NS, 'defs'));
  document.body.append(holder);
  const made = new Set();

  function paint(color) {
    const id = 'lit-' + color.slice(1).toLowerCase();
    if (!made.has(id)) {
      made.add(id);
      const gradient = document.createElementNS(NS, 'linearGradient');
      for (const [name, value] of [['id', id], ['x1', '0'], ['y1', '0'], ['x2', '.35'], ['y2', '1']]) gradient.setAttribute(name, value);
      for (const [offset, shade] of [['0', mix(color, 255, .22)], ['.55', color], ['1', mix(color, 0, isLight(color) ? .06 : .17)]]) {
        const stop = gradient.appendChild(document.createElementNS(NS, 'stop'));
        stop.setAttribute('offset', offset);
        stop.setAttribute('stop-color', shade);
      }
      defs.append(gradient);
    }
    return `url(#${id}) ${color}`;
  }

  function light(root) {
    if (root.nodeType !== 1 || root === holder) return;
    const shapes = [...root.querySelectorAll('svg [fill^="#"]')];
    if (root.matches('[fill^="#"]') && root.closest('svg')) shapes.push(root);
    for (const shape of shapes) {
      const color = shape.getAttribute('fill');
      if (hex.test(color)) shape.setAttribute('fill', paint(color));
    }
  }

  // The hero in the mirror bounces once when another sometimes food is eaten, not on every redraw.
  let sweets = 0;
  function puff() {
    const mirror = stage.querySelector('.meal-mirror');
    if (!mirror) return;
    const now = mirror.querySelectorAll('.junk-pips .on').length;
    const more = now > sweets;
    sweets = now;
    if (more && !calm.matches) mirror.querySelector('svg')?.animate?.(
      [{ scale: '.82 1.05' }, { scale: '1.2 .92', offset: .45 }, { scale: '1' }],
      { duration: 900, easing: 'ease-out' });
  }

  stage.addEventListener('click', event => {
    const drawing = event.target.closest('.meal-mirror')?.querySelector('svg');
    if (drawing && !calm.matches) drawing.animate?.(
      [{ rotate: '0deg' }, { rotate: '-6deg' }, { rotate: '6deg' }, { rotate: '0deg' }], { duration: 500 });
  });

  let lastParty = 0;
  function party() {
    if (calm.matches || performance.now() - lastParty < 2500) return;
    lastParty = performance.now();
    const box = document.createElement('div');
    box.className = 'confetti';
    box.setAttribute('aria-hidden', 'true');
    const colors = ['#ff6b6b', '#ffd93d', '#6bcB77', '#4d96ff', '#c77dff'];
    for (let i = 0; i < 70; i++) {
      const bit = box.appendChild(document.createElement('i'));
      bit.style.cssText = `left:${Math.random() * 100}%;background:${colors[i % colors.length]};--drift:${Math.random() * 30 - 15}vw;--turn:${Math.random() * 1440 - 720}deg;animation-delay:${Math.random() * .35}s;animation-duration:${1.5 + Math.random()}s`;
    }
    document.body.append(box);
    setTimeout(() => box.remove(), 2900);
  }

  new MutationObserver(records => {
    for (const record of records) {
      for (const node of record.addedNodes) {
        if (node.nodeType !== 1) continue;
        light(node);
        if (node.matches('.court-call.goal, .adventure-result, .pe-stats.results') || node.querySelector?.('.court-call.goal, .adventure-result, .pe-stats.results')) party();
      }
    }
    puff();
  }).observe(document.body, { childList: true, subtree: true });
  light(document.body);

  // A new scene swings gently into view. Redraws inside the same scene must stay perfectly still.
  let shown = stage.dataset.scene;
  new MutationObserver(() => {
    if (stage.dataset.scene === shown) return;
    shown = stage.dataset.scene;
    if (calm.matches) return;
    stage.querySelector('.copy')?.animate?.(
      [{ opacity: 0, transform: 'perspective(900px) translateY(28px) rotateX(7deg) scale(.97)' }, { opacity: 1, transform: 'none' }],
      { duration: 420, easing: 'cubic-bezier(.2,.9,.3,1.15)' });
  }).observe(stage, { attributes: true, attributeFilter: ['data-scene'] });

  // The map, cards and story characters lean with the mouse or finger.
  window.addEventListener('pointermove', event => {
    if (calm.matches) return;
    const root = document.documentElement.style;
    root.setProperty('--tilt-x', (event.clientX / innerWidth - .5).toFixed(3));
    root.setProperty('--tilt-y', (event.clientY / innerHeight - .5).toFixed(3));
  }, { passive: true });
}
