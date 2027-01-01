export default {
  hero: 'My hero', food: 'Healthy food', move: 'Strength', brain: 'Smart', strong: 'Strong and healthy! 💪', growing: 'Keep eating well and moving to grow strong!',
  map: 'Road map', mapLine: 'Look at your road map, hero! Pick your next adventure.',
  names: ['Family breakfast', 'Classroom quiz', 'Skipping rope', 'Supermarket helper', 'Build a plate', 'Habit match'],
  level: n => `Level ${n}`, done: 'Done', play: 'Play', locked: 'Locked',
  room: 'My room', restart: 'Start a new day', back: 'Back to road map', again: 'Play again',
  allDone: 'You finished all six levels! You are a true Suku-Suku Hero!',
  intro: {
    4: 'Mum: Help me shop! Is this food for every day, or only sometimes?',
    5: 'Dad: Fill the plate! Tap a food, then tap the part where it belongs.',
    6: 'Teacher: Find two pictures that are the same. They are healthy habits!',
  },
  everyday: 'Every day', sometimes: 'Sometimes', basket: n => `${n} of 10`,
  sections: { grain: 'Grains ¼', protein: 'Protein ¼', produce: 'Veggies and fruit ½' },
  habits: {
    toothbrush: 'Brush teeth', droplet: 'Drink water', bicycle: 'Ride a bike',
    'jump-rope': 'Skip rope', 'sleep-moon': 'Sleep well', 'wash-hands': 'Wash hands',
  },
  right: 'Yes! Well done!', wrong: 'Oops! Not that one.', tries: n => `Tries: ${n}`,
  mistakes: n => `Mistakes: ${n}`, result: 'Level complete!', earned: n => `+${n} stars`,
};
