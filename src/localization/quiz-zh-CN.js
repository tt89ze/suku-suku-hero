export default {
  title: '课堂问答', progress: (number, total) => `第 ${number} 题，共 ${total} 题`,
  teacherPrompt: name => `${name}，你觉得呢？`,
  guidance: '看看黑板上的题目，再选出正确答案。', pause: '。', stop: '。',
  retryGuidance: '根据提示，选另一个答案。',
  hintTitle: '小提示', hintLead: '做得不错！给你一个小提示。',
  tryAgain: '再试一次', correctTitle: '答对啦！', learnedTitle: '一起来学习吧',
  learnedVoice: '一起来学习吧。',
  correctAnswer: '答案', next: '下一题', results: '查看成绩',
  completion: '问答完成！', encouragement: '做得好，小英雄！今天你学会了许多健康的好习惯！',
  correctCount: '答对题数', completed: '完成题数', earned: '问答获得的星星',
  balance: '星星余额', continue: '继续去上体育课',
  choose: '选一个答案。',
};
