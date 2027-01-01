import { quizQuestions } from '../data/quiz-questions.js';
import { SCENE } from '../scenes/navigation.js';
import { breakfastAssets } from './breakfast-assets.js';
import classroom from '../art/classroom/classroom.webp?no-inline';

const local = import.meta.glob('../art/classroom/*.svg', { eager: true, query: '?no-inline', import: 'default' });
const shared = new Map(breakfastAssets[SCENE.BREAKFAST].map(asset => [asset.id, asset]));
const pictures = new Set(['classroom', 'teacher', ...quizQuestions.flatMap(question =>
  [question.clue, ...question.options.map(option => option.illustration)])]);

export const quizAssets = {
  [SCENE.CLASSROOM]: [...pictures].map(id => shared.get(id) ?? ({
    id, type: 'svg', url: id === 'classroom' ? classroom : local[`../art/classroom/${id}.svg`],
  })),
};
