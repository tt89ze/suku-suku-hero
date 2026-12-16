export const choices = {
  skin: ['#ffcc9c', '#edaa72', '#cb8654', '#9a5b3d', '#6c3e2c'],
  hair: ['crop', 'side', 'bob', 'curls', 'puffs', 'bun'],
  hairColor: ['#29302d', '#57372e', '#914b32', '#b77b39'],
  style: ['tee', 'overalls', 'dress', 'sport'],
  color: ['#27845e', '#ed7a58', '#e6ae35', '#4399cb', '#9369b8', '#df83aa'],
  accessory: ['none', 'glasses', 'headband', 'star'],
  name: ['Ari', 'Mei', 'Rafi', 'Nina', 'Bo', 'Mika'],
};

export const defaultHero = {
  skin: 1, hair: 1, hairColor: 0, style: 0, color: 0, accessory: 0, name: 0,
};

// The legacy style, colour and accessory indices remain readable in v1 saves.
export const creatorChoices = {
  skin: choices.skin,
  hair: choices.hair,
  hairColor: choices.hairColor,
  shirt: ['tee', 'polo', 'long-sleeve', 'sport'],
  shirtColor: choices.color,
  pants: ['shorts', 'track-shorts', 'trousers', 'cargo'],
  pantsColor: ['#4a625d', '#bd6454', '#ca9845', '#405668', '#795d96', '#c1779b'],
  shoes: ['sneakers', 'runners', 'slip-ons', 'boots'],
  shoesColor: ['#f9f6e9', '#459075', '#e47d6e', '#566f9f', '#9378b9', '#c39550'],
  extra: [0, 1, 2, 3],
  name: choices.name,
};

export const defaultClothes = { pants: 0, pantsColor: 3, shoes: 0, shoesColor: 0 };

export const heroTypes = {
  boy: { ...defaultHero, ...defaultClothes, type: 'boy', hair: 0, shirt: 3, shirtColor: 0, extra: 1 },
  girl: {
    ...defaultHero, ...defaultClothes, type: 'girl', hair: 5, hairColor: 1, shirt: 1, shirtColor: 4,
    pants: 2, pantsColor: 0, shoes: 2, shoesColor: 4, extra: 1, name: 1,
  },
};

export function selectHeroType(hero, type, preserveChoices) {
  if (!Object.hasOwn(heroTypes, type)) return hero;
  return preserveChoices ? { ...hero, type } : { ...heroTypes[type] };
}
