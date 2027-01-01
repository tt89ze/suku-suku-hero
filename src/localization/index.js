import en from './en.js';
import zhCN from './zh-CN.js';
import breakfastEn from './breakfast-en.js';
import breakfastZh from './breakfast-zh-CN.js';
import quizEn from './quiz-en.js';
import quizZh from './quiz-zh-CN.js';
import peEn from './pe-en.js';
import peZh from './pe-zh-CN.js';
import rewardEn from './reward-en.js';
import rewardZh from './reward-zh-CN.js';
import adventureEn from './adventure-en.js';
import adventureZh from './adventure-zh-CN.js';
import { sportEn, sportZh } from './sport.js';
import { refineEn, refineZh } from './refine.js';

export const messages = {
  en: { ...en, breakfast: breakfastEn, quiz: quizEn, pe: peEn, reward: rewardEn, refine: refineEn, adventure: adventureEn, sport: sportEn, locale: 'en' },
  'zh-CN': { ...zhCN, breakfast: breakfastZh, quiz: quizZh, pe: peZh, reward: rewardZh, refine: refineZh, adventure: adventureZh, sport: sportZh, locale: 'zh-CN' },
};
