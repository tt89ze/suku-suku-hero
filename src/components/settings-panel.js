import { audioButton, button } from './game-ui.js';

export function settingsPanel(text, audio, language) {
  const labels = text.refine;
  const controls = { ...text, music: labels.backgroundMusic, sound: labels.soundEffects };
  return `<div class="dialog-heading"><h2 id="settings-title">${text.settings}</h2>
    ${button({ action: 'close', label: text.close, variant: 'tool', symbol: 'close', iconOnly: true })}</div>
    <label class="setting-language"><span>${text.language}</span>
      <select data-setting-language><option value="en" lang="en"${language === 'en' ? ' selected' : ''}>English</option>
      <option value="zh-CN" lang="zh-CN"${language === 'zh-CN' ? ' selected' : ''}>简体中文</option></select>
    </label>
    ${audioButton('music', 'music', controls, audio.music, true)}
    ${audioButton('sound', 'speaker', controls, audio.sound, true)}
    ${button({ action: 'replay', label: labels.replay, symbol: 'speaker' })}
    <label class="volume">${text.volume}<input type="range" min="0" max="1" step="0.05" value="${audio.volume}"></label>
    ${button({ action: 'reset', label: text.reset })}`;
}
