import { foods } from './breakfast-foods.js';

export const adventureLevels = [4, 5, 6];
export const levelStars = [30, 20, 10];
export const mapIcons = ['🍳', '✏️', '🪢', '🛒', '🍽️', '🧠'];

const sometimesDrinks = ['soda', 'chocolate-milk'];
const everydayDrinks = ['water', 'milk', 'soy-milk'];

// Level 4: the items a child sorts into "every day" or "sometimes".
export const marketItems = foods
  .filter(food => (food.group === 'drink' ? [...sometimesDrinks, ...everydayDrinks].includes(food.id) : true))
  .map(food => ({ id: food.id, everyday: food.group !== 'sometimes' && !sometimesDrinks.includes(food.id) }));

// Level 5: the three parts of the healthy plate.
export const plateSections = ['grain', 'protein', 'produce'];
export const plateNeeds = { grain: 2, protein: 2, produce: 4 };
export const sectionOf = group => (group === 'vegetable' || group === 'fruit' ? 'produce' : group);

// Level 6: healthy habit pairs, drawn with the classroom pictures.
export const habits = ['toothbrush', 'droplet', 'bicycle', 'jump-rope', 'sleep-moon', 'wash-hands'];
