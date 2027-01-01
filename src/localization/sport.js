export const sportEn = {
  names: { football: 'Football', basketball: 'Basketball' },
  intro: {
    football: 'Coach: Drag the ball up and let go to kick. Aim where the goalkeeper is not!',
    basketball: 'Coach: Drag the ball up and let go to throw it into the hoop!',
  },
  back: 'Back to PE', results: 'See results',
  score: (hits, shots) => `Score ${hits} · Shot ${shots}/6`,
  goal: { football: 'GOAL! ⚽', basketball: 'SWISH! 🏀' },
  saved: { football: 'Saved! Aim away from the keeper.', basketball: 'Saved!' },
  post: { football: 'Off the post! So close.', basketball: 'Off the rim! So close.' },
  wide: { football: 'Wide! Try again.', basketball: 'Missed! Try again.' },
  full: 'Your energy is full!', finished: 'Great game!',
};

export const sportZh = {
  names: { football: '踢足球', basketball: '投篮球' },
  intro: {
    football: '教练：按住球往上拖，松手就踢出去。避开守门员！',
    basketball: '教练：按住球往上拖，松手就投进篮筐！',
  },
  back: '回体育课', results: '看成绩',
  score: (hits, shots) => `进球 ${hits} · 第 ${shots}/6 次`,
  goal: { football: '进球啦！⚽', basketball: '空心入网！🏀' },
  saved: { football: '被扑出啦！避开守门员。', basketball: '被挡住啦！' },
  post: { football: '打中门柱！就差一点。', basketball: '打中篮筐！就差一点。' },
  wide: { football: '踢偏了！再来一次。', basketball: '没投进！再来一次。' },
  full: '你的能量满啦！', finished: '打得好！',
};
