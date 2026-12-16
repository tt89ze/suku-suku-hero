import { Howl } from 'howler';

const tracks = {
  title: { beat: 0.34, notes: [72, 76, 79, 76, 74, 77, 81, 77, 76, 79, 84, 79, 74, 77, 79, 67],
    chords: [[60, 64, 67, 72], [62, 65, 69, 74], [60, 64, 67, 72], [55, 62, 67, 71]] },
  creator: { beat: 0.39, notes: [76, 79, 81, 79, 74, 76, 79, 76, 72, 76, 79, 76, 74, 77, 76, 72] },
  morning: { beat: 0.48, notes: [67, 72, 76, 72, 69, 74, 77, 74, 72, 76, 79, 81, 77, 74, 72, 67] },
  breakfast: { beat: 0.42, notes: [72, 76, 74, 76, 77, 81, 79, 77, 76, 79, 81, 79, 74, 77, 76, 72] },
  classroom: { beat: 0.5, notes: [69, 72, 76, 72, 71, 74, 77, 74, 72, 76, 81, 79, 77, 74, 72, 67] },
  pe: { beat: 0.32, notes: [72, 76, 79, 76, 74, 77, 79, 77, 76, 79, 81, 84, 81, 79, 77, 74] },
  reward: { beat: 0.48, notes: [72, 79, 76, 74, 76, 81, 79, 76, 74, 77, 81, 77, 76, 74, 72, 67] },
};

const effectsByName = {
  alarm: { seconds: 1.65, loop: true, notes: [
    [78, 0, .13, .14, 'triangle'], [83, .16, .15, .13, 'triangle'],
    [78, .37, .13, .14, 'triangle'], [83, .54, .16, .12, 'triangle'],
  ] },
  'morning-birds': { seconds: 1.42, notes: [
    [91, .78, .12, .075], [95, .92, .13, .068], [93, 1.1, .14, .055],
  ] },
  footsteps: { seconds: .57, notes: [
    [42, .025, .14, .19, 'triangle'], [53, .035, .08, .06],
    [38, .28, .15, .19, 'triangle'], [51, .29, .09, .075],
  ] },
  'kitchen-clink': { seconds: .93, notes: [[87, .42, .13, .065], [93, .56, .17, .045]] },
  'wake-chime': { seconds: .45, notes: [
    [72, .01, .2, .13, 'triangle'], [76, .075, .22, .12], [81, .16, .25, .10],
  ] },
  'morning-chime': { seconds: .38, notes: [[69, 0, .16, .105], [76, .08, .24, .105]] },
  'food-pick': { seconds: .20, notes: [[72, 0, .12, .13, 'triangle'], [77, .045, .12, .11]] },
  'food-crunch': { seconds: .23, notes: [[64, 0, .09, .09, 'triangle'], [75, .08, .12, .12, 'triangle']] },
  'food-place': { seconds: .21, notes: [[65, 0, .13, .14], [78, .035, .13, .08]] },
  'food-chew': { seconds: .37, notes: [[45, .02, .08, .09, 'triangle'], [42, .14, .08, .07, 'triangle'], [39, .25, .09, .05, 'triangle']] },
  'food-drink': { seconds: .36, notes: [[62, .02, .13, .12], [57, .09, .11, .11], [67, .20, .10, .10]] },
  'meal-mum': { seconds: .31, notes: [[72, 0, .15, .10], [79, .08, .18, .11]] },
  'meal-dad': { seconds: .32, notes: [[62, 0, .13, .10], [71, .08, .20, .11]] },
  'meal-low': { seconds: .39, notes: [[62, .01, .18, .09], [57, .13, .22, .085]] },
  'meal-recover': { seconds: .55, notes: [[69, 0, .18, .11], [74, .08, .2, .12], [81, .18, .30, .13]] },
  'meal-stars': { seconds: .72, notes: [[72, 0, .17, .13], [76, .09, .22, .14], [79, .18, .26, .12], [84, .29, .35, .15, 'triangle']] },
  'quiz-ambience': { seconds: .82, notes: [[62, .06, .09, .065, 'triangle'], [66, .17, .095, .055], [84, .41, .24, .08]] },
  'quiz-select': { seconds: .17, notes: [[75, .015, .12, .10, 'triangle']] },
  'quiz-correct': { seconds: .62, notes: [[72, .015, .18, .13], [76, .095, .24, .12], [84, .23, .32, .12]] },
  'quiz-wrong': { seconds: .32, notes: [[69, .01, .145, .09], [65, .105, .17, .075]] },
  'quiz-hint': { seconds: .27, notes: [[71, .015, .11, .09], [77, .085, .15, .08]] },
  'quiz-reward': { seconds: .47, notes: [[67, .02, .15, .11], [72, .14, .23, .10]] },
  'quiz-celebrate': { seconds: .88, notes: [[72, .01, .18, .12], [76, .12, .19, .13], [79, .25, .22, .14], [84, .38, .42, .14]] },
  'quiz-next': { seconds: .26, notes: [[64, .01, .10, .09], [72, .095, .135, .10]] },
  'pe-outside': { seconds: 1.25, notes: [[88, .17, .13, .05], [92, .37, .10, .05], [89, .65, .14, .05]] },
  'pe-count': { seconds: .16, notes: [[71, 0, .13, .10]] },
  'pe-go': { seconds: .34, notes: [[76, 0, .15, .11], [83, .1, .19, .09]] },
  'pe-whoosh': { seconds: .14, notes: [[47, 0, .09, .055, 'triangle'], [57, .035, .07, .032]] },
  'pe-jump': { seconds: .27, notes: [[59, 0, .12, .13, 'triangle', 77], [77, .09, .16, .07, 'sine', 68]] },
  'pe-land': { seconds: .17, notes: [[43, 0, .14, .073, 'triangle']] },
  'pe-pause': { seconds: .24, notes: [[72, 0, .10, .07], [66, .095, .12, .07]] },
  'pe-resume': { seconds: .24, notes: [[66, 0, .10, .07], [73, .095, .12, .07]] },
  'pe-reward': { seconds: .90, notes: [[72, 0, .17, .12], [76, .09, .19, .10], [79, .22, .20, .11], [84, .37, .47, .12]] },
  'reward-welcome': { seconds: .37, notes: [[72, 0, .17, .08], [76, .09, .18, .08], [79, .17, .17, .07]] },
  'reward-shop': { seconds: .30, notes: [[74, 0, .12, .08], [81, .08, .16, .075]] },
  'reward-select': { seconds: .18, notes: [[78, 0, .12, .08, 'triangle']] },
  'reward-confirm': { seconds: .21, notes: [[73, 0, .10, .075], [77, .055, .12, .065]] },
  'reward-purchase': { seconds: .71, notes: [[74, 0, .17, .085], [78, .09, .20, .09], [81, .18, .24, .085], [86, .28, .38, .07]] },
  'reward-short': { seconds: .30, notes: [[73, 0, .13, .069], [70, .09, .18, .064]] },
  'reward-equip': { seconds: .34, notes: [[78, 0, .12, .08], [83, .10, .14, .07]] },
  'reward-place': { seconds: .32, notes: [[58, 0, .09, .08, 'triangle'], [75, .08, .16, .07]] },
  'reward-kitten': { seconds: .38, notes: [[81, 0, .11, .07], [84, .07, .13, .067], [79, .16, .17, .06, 'triangle']] },
  'reward-puppy': { seconds: .34, notes: [[57, 0, .095, .074, 'triangle'], [61, .025, .09, .052], [58, .12, .12, .068, 'triangle']] },
};

function tone(context, note, start, time, gain, type = 'sine', endNote = note) {
  const oscillator = context.createOscillator();
  const envelope = context.createGain();
  oscillator.type = type;
  oscillator.frequency.value = 440 * 2 ** ((note - 69) / 12);
  if (endNote !== note) {
    oscillator.frequency.setValueAtTime(oscillator.frequency.value, start);
    oscillator.frequency.exponentialRampToValueAtTime(440 * 2 ** ((endNote - 69) / 12), start + time);
  }
  envelope.gain.setValueAtTime(0, start);
  envelope.gain.linearRampToValueAtTime(gain, start + 0.014);
  envelope.gain.exponentialRampToValueAtTime(0.0001, start + time - 0.003);
  envelope.gain.linearRampToValueAtTime(0, start + time);
  oscillator.connect(envelope).connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + time);
}

function wave(buffer) {
  const samples = buffer.getChannelData(0);
  const bytes = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(bytes);
  for (const [offset, word] of [[0, 'RIFF'], [8, 'WAVEfmt '], [36, 'data']]) {
    [...word].forEach((char, i) => view.setUint8(offset + i, char.charCodeAt(0)));
  }
  view.setUint32(4, bytes.byteLength - 8, true);
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, buffer.sampleRate, true);
  view.setUint32(28, buffer.sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  view.setUint32(40, samples.length * 2, true);
  samples.forEach((sample, i) => view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, sample)) * 32767, true));
  return URL.createObjectURL(new Blob([bytes], { type: 'audio/wav' }));
}

async function synthesize(name) {
  const track = tracks[name];
  const effect = effectsByName[name];
  const seconds = track ? track.beat * track.notes.length : effect?.seconds ?? 0.3;
  const context = new OfflineAudioContext(1, Math.ceil(seconds * 22050), 22050);
  if (track) {
    track.notes.forEach((note, i) => {
      const start = i * track.beat;
      tone(context, note, start, track.beat * 0.88, 0.17, 'triangle');
      if (track.chords && i % 2 === 0) {
        track.chords[Math.floor(i / 4)].forEach((string, index) =>
          tone(context, string, start + index * .018, .22, .065, 'triangle'));
      }
      if (i % 2 === 0) tone(context, [48, 50, 53, 55][Math.floor(i / 4)], start, track.beat * 1.65, 0.16);
    });
  } else if (effect) {
    for (const note of effect.notes) tone(context, ...note);
    if (name === 'food-chew') {
      const burst = context.createBuffer(1, Math.round(context.sampleRate * .07), context.sampleRate);
      const samples = burst.getChannelData(0);
      for (let i = 0; i < samples.length; i++) {
        const progress = i / samples.length;
        samples[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * progress) * (1 - progress) * .55;
      }
      const filter = context.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 1500;
      filter.connect(context.destination);
      for (const start of [.02, .14, .25]) {
        const crunch = context.createBufferSource();
        crunch.buffer = burst;
        crunch.connect(filter);
        crunch.start(start);
      }
    }
  } else {
    tone(context, name === 'tap' ? 77 : 76, 0, 0.09, 0.23);
    tone(context, name === 'tap' ? 81 : 84, 0.05, 0.16, 0.18, 'triangle');
  }
  const src = wave(await context.startRendering());
  return new Howl({ src: [src], format: ['wav'], loop: Boolean(track || effect?.loop) });
}

export function createAudio() {
  const cache = new Map();
  let active;
  let revision = 0;
  let unlocked = false;
  let effectRevision = 0;
  const effects = new Set();
  const soundFor = name => {
    if (!cache.has(name)) cache.set(name, synthesize(name));
    return cache.get(name);
  };

  function stopEffects() {
    effectRevision++;
    for (const effect of effects) effect.stop();
    effects.clear();
  }

  return {
    stopEffects,
    stopScene() {
      revision++;
      active?.stop();
      active = undefined;
      stopEffects();
    },
    unlock() { unlocked = true; },
    async music(scene, settings) {
      const request = ++revision;
      if (!unlocked || !settings.music || !tracks[scene]) {
        active?.stop();
        active = undefined;
        return;
      }
      try {
        const sound = await soundFor(scene);
        if (request !== revision) return;
        sound.volume(settings.volume * 0.58);
        if (active === sound) return;
        active?.stop();
        active = sound;
        active.play();
      } catch {
        // Audio is optional on browsers without Web Audio support.
      }
    },
    async effect(name, settings) {
      if (!unlocked || !settings.sound) return;
      const request = effectRevision;
      try {
        const sound = await soundFor(name);
        if (request !== effectRevision || !settings.sound) return;
        effects.add(sound);
        sound.volume(settings.volume);
        sound.play();
      } catch {
        // Interface feedback also appears on screen.
      }
    },
  };
}

