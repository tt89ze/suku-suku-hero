// A short invitation before each level: someone walks in, asks the child to join, then the level starts.
import { heroSvg } from '../characters/avatar.js';
import mum from '../art/morning/mum-greeting.svg?no-inline';
import dad from '../art/morning/dad.svg?no-inline';
import teacher from '../art/classroom/teacher.svg?no-inline';

const friends = [
  { type: 'girl', skin: 0, hair: 4, hairColor: 2, style: 2, color: 4, accessory: 3, name: 1 },
  { type: 'boy', skin: 3, hair: 0, hairColor: 0, style: 1, color: 3, accessory: 0, name: 3 },
];
const person = url => `<img src="${url}" alt="">`;
const friend = index => heroSvg(friends[index]);

// Who walks in for each level, and what they bring with them.
const cast = {
  1: { people: () => [person(mum)], props: ['🍳', '🥛', '🍞'] },
  2: { people: () => [person(teacher)], props: ['🔔', '📚', '✏️'] },
  3: { people: () => [friend(0), friend(1)], props: ['🪢', '👟', '🎵'] },
  4: { people: () => [person(mum)], props: ['🛒', '🍎', '🥕'] },
  5: { people: () => [person(dad)], props: ['🍽️', '🍚', '🥬'] },
  6: { people: () => [friend(1), friend(0)], props: ['🃏', '💧', '🪥'] },
};

export function playLevelStory(level, labels, { onSpeak, onGo }) {
  document.querySelector('.level-story')?.remove();
  const t = labels.story;
  const lines = t.lines[level];
  const overlay = document.createElement('div');
  overlay.className = `level-story story-${level}`;
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.innerHTML = `
    <div class="story-props" aria-hidden="true">${cast[level].props.map((prop, i) => `<i style="--i:${i}">${prop}</i>`).join('')}</div>
    <div class="story-cast">${cast[level].people().map((art, i) => `<figure class="${i ? 'second' : 'first'}">
      ${lines[i] ? `<figcaption>${lines[i]}</figcaption>` : ''}<div class="walker">${art}</div></figure>`).join('')}</div>
    <div class="story-actions">
      <button type="button" class="story-go">${t.go}</button>
      <button type="button" class="story-later">${t.later}</button>
    </div>`;
  const close = () => {
    document.removeEventListener('keydown', escape);
    overlay.remove();
  };
  const escape = event => { if (event.key === 'Escape') close(); };
  overlay.querySelector('.story-go').addEventListener('click', () => { close(); onGo(); });
  overlay.querySelector('.story-later').addEventListener('click', close);
  document.addEventListener('keydown', escape);
  document.body.append(overlay);
  overlay.querySelector('.story-go').focus();
  onSpeak?.(lines[0]);
}
