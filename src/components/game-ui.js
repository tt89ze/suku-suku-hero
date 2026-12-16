import { icon } from '../art/icons.js';

export function button({ action, label, variant = 'quiet', symbol, trailing, iconOnly = false, pressed, autofocus = false }) {
  return `<button class="${variant}" data-action="${action}"${iconOnly ? ` aria-label="${label}" title="${label}"` : ''}
    ${pressed === undefined ? '' : ` aria-pressed="${pressed}"`}${autofocus ? ' autofocus' : ''}>
    ${symbol ? icon(symbol) : ''}${iconOnly ? '' : label}${trailing ? icon(trailing) : ''}</button>`;
}

export function sceneHeading(content, variant = '') {
  return `<h1 id="scene-title" class="${variant}" tabindex="-1">${content}</h1>`;
}

export function homeButton(text) {
  return button({ action: 'home', label: text.home, variant: 'quiet back', symbol: 'back' });
}

export function audioButton(key, symbol, text, enabled, labelled = false) {
  if (!labelled) {
    return button({
      action: key, label: text[key], symbol, iconOnly: true, pressed: enabled,
      variant: enabled ? 'tool' : 'tool off',
    });
  }
  return `<button class="setting-toggle" data-action="${key}" aria-label="${text[key]}" aria-pressed="${enabled}">
    ${icon(symbol)}<span>${text[key]}</span><strong>${enabled ? text.on : text.off}</strong></button>`;
}
