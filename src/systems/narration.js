const engine = globalThis.speechSynthesis;
let queued;
let unlocked = false;
let voiceTimeout;

// Lines starting with a speaker name get that character's voice; the name itself is not read out.
const speakers = [
  { names: /^(Mum|妈妈)\s*[:：]\s*/, female: true, pitch: 1.15, rate: 0.95 },
  { names: /^(Dad|爸爸)\s*[:：]\s*/, female: false, pitch: 0.85, rate: 0.93 },
  { names: /^(Teacher|老师)\s*[:：]\s*/, female: true, pitch: 1.0, rate: 0.92 },
  { names: /^(Coach|教练)\s*[:：]\s*/, female: false, pitch: 1.05, rate: 1.0 },
];
const narrator = { female: true, pitch: 1.05, rate: 0.94 };
const femaleNames = /female|jenny|aria|ana|sonia|libby|samantha|zira|hazel|susan|karen|xiaoxiao|xiaoyi|huihui|yaoyao|tingting|meijia/i;
const maleNames = /\bmale|guy|ryan|davis|tony|david|mark|george|daniel|alex|yunxi|yunyang|yunjian|kangkang/i;
// Edge "Natural" and other neural voices sound far more human than the built-in system voices.
const humanNames = /natural|neural|premium|enhanced/i;
const betterNames = /online|google/i;

function pickVoice(voices, female) {
  const wanted = female ? femaleNames : maleNames;
  const unwanted = female ? maleNames : femaleNames;
  const score = voice => {
    const name = voice.name ?? '';
    return (wanted.test(name) ? 4 : unwanted.test(name) ? -4 : 0) + (humanNames.test(name) ? 6 : betterNames.test(name) ? 2 : 0);
  };
  return voices.reduce((best, voice) => (!best || score(voice) > score(best) ? voice : best), undefined);
}

// Each sentence gets its own tone: excited for "!", rising for a question, calm otherwise.
function moods(text) {
  const sentences = text.match(/[^.!?。！？]+[.!?。！？]+["'”’]*|[^.!?。！？]+$/g) ?? [text];
  return sentences.map(sentence => sentence.trim()).filter(Boolean).map(sentence => {
    const end = sentence.replace(/["'”’]+$/, '').slice(-1);
    const [pitch, rate] = '!！'.includes(end) ? [.14, .06] : '?？'.includes(end) ? [.08, -.02] : [0, -.02];
    return { sentence, pitch, rate };
  });
}

function speak(request, voices) {
  const { text, language } = request;
  const prefix = language.toLowerCase().split('-')[0];
  const compatible = voices.filter(voice => {
    const root = voice.lang.toLowerCase().split(/[-_]/)[0];
    return root === prefix || (prefix === 'zh' && root === 'cmn');
  });
  const preferred = language === 'en' ? ['en-US', 'en-GB'] : ['zh-CN', 'zh-SG', 'cmn-CN'];
  const regional = compatible.filter(option =>
    preferred.some(lang => option.lang.replace('_', '-').toLowerCase() === lang.toLowerCase()));
  const speaker = speakers.find(entry => entry.names.test(text)) ?? narrator;
  const voice = pickVoice(regional.length ? regional : compatible, speaker.female);
  // A human-sounding voice already has its own intonation, so it is only nudged.
  const strength = humanNames.test(voice?.name ?? '') ? .4 : 1;
  for (const mood of moods(text.replace(speaker.names ?? /^$/, ''))) {
    const line = new SpeechSynthesisUtterance(mood.sentence);
    line.lang = voice?.lang ?? (language === 'en' ? 'en-US' : 'zh-CN');
    if (voice) line.voice = voice;
    line.rate = speaker.rate + mood.rate * strength;
    line.pitch = speaker.pitch + mood.pitch * strength;
    line.volume = .94;
    engine.speak(line);
  }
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

