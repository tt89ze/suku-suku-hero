const engine = globalThis.speechSynthesis;
let queued;
let unlocked = false;
let voiceTimeout;

function speak(request, voices) {
  const { text, language } = request;
  const prefix = language.toLowerCase().split('-')[0];
  const compatible = voices.filter(voice => {
    const root = voice.lang.toLowerCase().split(/[-_]/)[0];
    return root === prefix || (prefix === 'zh' && root === 'cmn');
  });
  const preferred = language === 'en' ? ['en-US', 'en-GB'] : ['zh-CN', 'zh-SG', 'cmn-CN'];
  const voice = preferred.map(lang => compatible.find(option => option.lang.replace('_', '-').toLowerCase() === lang.toLowerCase()))
    .find(Boolean) ?? compatible[0];
  const line = new SpeechSynthesisUtterance(text);
  line.lang = voice?.lang ?? (language === 'en' ? 'en-US' : 'zh-CN');
  if (voice) line.voice = voice;
  line.rate = 0.88;
  line.volume = .94;
  engine.speak(line);
}

function flush() {
  if (!unlocked || !queued) return;
  const request = queued;
  queued = undefined;
  clearTimeout(voiceTimeout);
  speak(request, engine.getVoices());
}

function playWhenReady() {
  if (!unlocked || !queued) return;
  clearTimeout(voiceTimeout);
  if (engine.getVoices().length) flush();
  else voiceTimeout = setTimeout(flush, 250);
}

engine?.addEventListener('voiceschanged', playWhenReady);

export function unlockNarration() {
  if (unlocked || globalThis.navigator?.userActivation?.hasBeenActive === false) return;
  unlocked = true;
  // A Start or Continue click can replace the queued title line during the same event.
  queueMicrotask(playWhenReady);
}

export function stopNarration() {
  queued = undefined;
  clearTimeout(voiceTimeout);
  engine?.cancel();
}

export function narrate(text, language, enabled) {
  stopNarration();
  if (!enabled || !engine || !text) return;
  queued = { text, language };
  playWhenReady();
}

