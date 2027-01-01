// A short, different animation for each of the six levels, played over the level as it opens.
const item = (name, symbol) => `<i class="${name}">${symbol}</i>`;
const many = (name, symbols) => symbols.map((symbol, i) => `<i class="${name}" style="--i:${i}">${symbol}</i>`).join('');

const acts = {
  // Breakfast: an egg jumps out of the pan.
  1: () => item('pan', '🍳') + many('toss', ['🥚', '🍞', '🥛']) + many('steam', ['♨️', '♨️']),
  // Quiz: the school bell rings and a pencil writes across the board.
  2: () => item('bell', '🔔') + '<i class="board"><b></b><b></b><b></b></i>' + item('pencil', '✏️') + many('ask', ['❓', '💡', '❓']),
  // Skipping: a rope swings round while the shoes bounce.
  3: () => '<i class="loop"></i>' + many('shoe', ['👟', '👟']) + many('beat', ['🎵', '🎶', '🎵']),
  // Supermarket: a trolley rolls in and food drops into it.
  4: () => item('cart', '🛒') + many('drop', ['🥕', '🍎', '🥦', '🐟']),
  // Healthy plate: quarter, quarter, half.
  5: () => '<i class="pie"></i>' + many('fly', ['🍚', '🍗', '🥬']),
  // Habit match: cards flip over one after another.
  6: () => many('card', ['🪥', '💧', '😴', '🏃']),
};

export function playLevelIntro(level, title) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelector('.level-intro')?.remove();
  const overlay = document.createElement('div');
  overlay.className = `level-intro intro-${level}`;
  overlay.setAttribute('aria-hidden', 'true');
  overlay.innerHTML = `<p>${title}</p><div class="act">${acts[level]()}</div>`;
  const close = () => overlay.remove();
  overlay.addEventListener('click', close);
  document.body.append(overlay);
  setTimeout(close, 2600);
}
