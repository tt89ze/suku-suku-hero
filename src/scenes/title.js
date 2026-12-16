import plate from '../art/plate.svg';
import { button, sceneHeading } from '../components/game-ui.js';

export function titlePanel(text, created) {
  return `
    ${sceneHeading(`<img src="${plate}" alt=""><span>${text.titleTop} <strong>${text.titleMain}</strong></span>`, 'game-logo')}
    <div class="title-caption" data-caption-slot></div>
    <div class="title-actions${created ? ' title-actions-returning' : ''}">
      ${button({ action: created ? 'continue' : 'start', label: created ? text.resume : text.start,
        variant: 'primary', symbol: 'play', trailing: 'arrow' })}
      ${created ? button({ action: 'new', label: text.newGame, variant: 'primary', trailing: 'arrow' }) : ''}
      ${created ? button({ action: 'edit-hero', label: text.refine.editHero, variant: 'primary', trailing: 'arrow' }) : ''}
    </div>`;
}
