export const sportEn = {
  names: { football: 'Football', basketball: 'Basketball' },
  intro: {
    football: 'Coach: Kick when the ball marker is on the green space. Score goals!',
    basketball: 'Coach: Shoot when the marker is in the green middle!',
  },
  action: { football: 'Kick!', basketball: 'Shoot!' }, back: 'Back to PE', results: 'See results',
  score: (hits, shots) => `Score ${hits} · Shot ${shots}/6`, right: 'Great shot!', wrong: 'Missed! Try again.',
  full: 'Your energy is full!', finished: 'Great game!',
};

export const sportZh = {
  names: { football: '踢足球', basketball: '投篮球' },
  intro: {
    football: '教练：标记到绿色空位时踢球，射门得分！',
    basketball: '教练：标记到中间绿色时投篮！',
  },
  action: { football: '踢！', basketball: '投！' }, back: '回体育课', results: '看成绩',
  score: (hits, shots) => `进球 ${hits} · 第 ${shots}/6 次`, right: '好球！', wrong: '没进！再试一次。',
  full: '你的能量满啦！', finished: '打得好！',
};
