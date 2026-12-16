// Run against the Vite development server in an isolated Chrome DevTools tab:
// await (await import('/verification/character-creator-browser.js')).checkCreatorViewport()
// Run again after resizing or rotating. The check changes the draft only.
const find = selector => document.querySelector(selector);
const click = selector => {
  const control = find(selector);
  if (!control) throw new Error(`Missing character creator control: ${selector}`);
  control.click();
};

export async function checkCreatorViewport() {
  const stage = find('.stage');
  if (stage.dataset.sceneId === 'S0') click('[data-action=start]');
  if (stage.dataset.creatorStep === 'edit') click('[data-action=choose-type]');

  let minimumHairClearance = Infinity;
  const failures = [];
  for (const type of ['boy', 'girl']) {
    click(`[data-hero-type=${type}]`);
    click('[data-action=customise]');
    click('[data-category=hair]');
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const art = find('.art');
    const frame = art.getBoundingClientRect();
    const world = find('#world').getBoundingClientRect();
    const canvas = find('#world canvas').getBoundingClientRect();
    for (const value of ['top', 'left', 'width', 'height']) {
      if (Math.abs(frame[value] - world[value]) > 1 || Math.abs(world[value] - canvas[value]) > 1) {
        failures.push(`${type} artwork and canvas differ in ${value}`);
      }
    }
    for (let index = 0; index < 6; index++) {
      click(`[data-option-category=hair][data-option="${index}"]`);
      const svg = find('.art .hero svg');
      const viewport = svg.getBoundingClientRect();
      for (const layer of svg.querySelectorAll('[data-hero-layer^=hair]')) {
        if (!layer.children.length) continue;
        const bounds = layer.getBBox();
        const matrix = layer.getScreenCTM();
        const topWithStroke = new DOMPoint(bounds.x, bounds.y).matrixTransform(matrix).y - 1.75 * matrix.d;
        const clearance = topWithStroke - Math.max(frame.top, viewport.top);
        minimumHairClearance = Math.min(minimumHairClearance, clearance);
        if (clearance < -.5) failures.push(`${type} hairstyle ${index + 1} clips at the top`);
      }
    }
    for (const key of ['pants', 'shoes']) {
      click(`[data-category=${key}]`);
      for (let index = 0; index < 4; index++) {
        click(`[data-option-category=${key}][data-option="${index}"]`);
        const layer = find(`.art .hero [data-hero-layer=${key}]`);
        const bounds = layer.getBoundingClientRect();
        if (bounds.left < frame.left || bounds.right > frame.right || bounds.bottom > frame.bottom) {
          failures.push(`${type} ${key} ${index + 1} clips in the preview`);
        }
      }
    }

    const names = [...stage.querySelectorAll('.creator-names .choice')];
    if (names.length !== 6 || names.some(name => name.offsetWidth < 64 || name.offsetHeight < 64) ||
      getComputedStyle(find('.creator-names .choices')).gap !== '16px') {
      failures.push(`${type} name targets are too small or too close together`);
    }
    if (innerWidth >= 320 && new Set(names.map(name => name.offsetLeft)).size < 2) {
      failures.push(`${type} name targets are stacked in a single column`);
    }
    if (stage.scrollWidth > stage.clientWidth || document.documentElement.scrollWidth > innerWidth) {
      failures.push(`${type} editor overflows horizontally`);
    }
    const save = find('[data-action=save]');
    save.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    const bounds = save.getBoundingClientRect();
    if (bounds.top < 0 || bounds.bottom > innerHeight + 1) failures.push(`${type} Save button is out of reach`);
    stage.scrollTop = 0;
    click('[data-action=choose-type]');
  }
  if (failures.length) throw new Error(failures.join('\n'));
  return { width: innerWidth, height: innerHeight, hairstyles: 12, minimumHairClearance };
}

// Check the interactive choices and assert that switching type loads its own catalogue.
export async function checkCreatorChoices() {
  const { creatorChoices } = await import('../src/characters/options.js');
  const { creatorCategories } = await import('../src/scenes/creator.js');
  if (find('.stage').dataset.sceneId === 'S0') click('[data-action=start]');
  if (find('.stage').dataset.creatorStep === 'edit') click('[data-action=choose-type]');
  const fields = {
    hair: 'hair-front', hairColor: 'hair-front', shirt: 'outfit', shirtColor: 'outfit',
    pants: 'pants', pantsColor: 'pants', shoes: 'shoes', shoesColor: 'shoes',
  };
  const applied = {};
  for (const type of ['boy', 'girl']) {
    click(`[data-hero-type=${type}]`);
    click('[data-action=customise]');
    const categories = [...document.querySelectorAll('[data-category]')].map(button => button.dataset.category);
    if (categories.join() !== Object.keys(creatorCategories).join()) throw new Error('Incorrect category order');
    applied[type] = 0;
    for (const [category, keys] of Object.entries(creatorCategories)) {
      click(`[data-category=${category}]`);
      for (const key of category === 'skin' ? [...keys, 'name'] : keys) {
        const selector = `[data-option-category=${key}]`;
        const nodes = [...document.querySelectorAll(selector)];
        if (nodes.length !== creatorChoices[key].length) throw new Error(`Incorrect ${type} ${key} option count`);
        for (const [index, button] of nodes.entries()) {
          button.click();
          if (!button.matches('[aria-pressed=true]') || document.querySelectorAll(`${selector}[aria-pressed=true]`).length !== 1) {
            throw new Error(`Incorrect ${type} ${key} selection`);
          }
          const svg = find('.art .hero svg');
          const value = creatorChoices[key][index];
          if (typeof value === 'string' && value.startsWith('#')) {
            const selected = fields[key] ? svg.querySelector(`[data-hero-layer=${fields[key]}]`) : svg;
            if (!selected.matches(`[fill="${value}"]`) && !selected.querySelector(`[fill="${value}"]`)) {
              throw new Error(`Incorrect ${type} ${key} preview fill`);
            }
          }
          if (key === 'name' && !find('.art .name-tag').textContent.includes(button.textContent.trim())) {
            throw new Error(`Incorrect ${type} preview name`);
          }
          applied[type]++;
        }
      }
    }
    click('[data-action=choose-type]');
  }
  return applied;
}
