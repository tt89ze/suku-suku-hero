const tapJump = '绳子到脚边时，点“跳！”按钮。';

export default {
  title: '体育课', lead: '跟着节奏跳绳',
  welcome: `教练：体育课到啦！小朋友每天要动够60分钟。我们来跳绳！${tapJump}`,
  groundTip: tapJump, shortLesson: '每天活动60分钟',
  lesson: '每天可以活动大约60分钟。试试跑步、跳舞、骑车，或者到户外玩！',
  realPlay: '这个游戏用来练习节奏。也别忘了在现实生活中运动和玩耍！',
  practice: '练习', practiceAgain: '再练一次', start: '开始游戏', practiceDone: '练习完成！',
  practiceProgress: (n, total) => `第 ${n} 次练习，共 ${total} 次`,
  practiceTip: '看到绿色提示就点“跳！”按钮。一共可以练习三次！',
  ready: '准备好', jumpNow: '现在跳！', watch: '看好跳绳', jump: '跳！',
  success: '跳得好！', miss: '哎呀，太早或太晚了！-1',
  missedCycle: '没有跳过绳子！-1',
  pause: '暂停', paused: '已暂停', resume: '继续', time: '剩余时间', score: '跳绳次数',
  pausedTip: `已暂停。${tapJump}`,
  energy: '游戏能量', energyNote: '能量条显示的是游戏里的能量。',
  results: '体育课成绩', reward: '体育课获得的星星', bonus: '旅程奖励', balance: '星星余额',
  praise: '真棒，小英雄！每天运动和玩耍，有助于保持身体健康！',
  praiseFull: '哇，你好棒！你的能量满格啦！',
  replay: '再玩一次体育课', room: '看我的关卡地图', points: '得分', football: '踢足球', basketball: '投篮球',
  waiting: '奖励室将在下次更新开放。你的成绩和星星已经保存。',
  coach: '体育教练', keyHint: '⌨️ 按空格键跳 · 🖱️ 移动鼠标看四周',
};
