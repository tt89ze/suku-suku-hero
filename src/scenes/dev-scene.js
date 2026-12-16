import { button, homeButton, sceneHeading } from '../components/game-ui.js';
import { SCENE } from './navigation.js';

export const DEV_SCENE = 'DEV';

const copy = {
  en: { heading: 'Integration test', instruction: 'Resize the artwork or return home to test navigation.', resize: 'Toggle panel height' },
  'zh-CN': { heading: '集成测试', instruction: '调整画面大小，或返回首页测试导航。', resize: '切换画面高度' },
};

export function devScene(language, text, { art, world, panel }) {
  const content = () => copy[language()];
  return {
    layout: 'title',
    assetScene: SCENE.TITLE,
    background: 'title-garden',
    avatar: 'mascot',
    instruction: () => content().instruction,
    render: () => `<div class="scene-heading">${homeButton(text())}${sceneHeading(content().heading)}</div>
      <p class="intro">${content().instruction}</p>
      <p class="intro" data-dev-size>${world.dataset.camera ?? ''}</p>
      <div class="title-actions">${button({ action: 'dev-resize', label: content().resize })}</div>`,
    enter({ signal }) {
      world.addEventListener('artworkresize', () => {
        panel.querySelector('[data-dev-size]').textContent = world.dataset.camera;
      }, { signal });
      panel.addEventListener('click', event => {
        if (!event.target.closest('[data-action=dev-resize]')) return;
        art.classList.toggle('dev-compact');
      }, { signal });
      signal.addEventListener('abort', () => art.classList.remove('dev-compact'), { once: true });
    },
  };
}
