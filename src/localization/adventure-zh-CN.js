export default {
  hero: '我的小英雄', food: '健康饮食', move: '力气', brain: '知识', strong: '又壮又健康！💪', growing: '继续好好吃饭、多运动，就会越来越壮！',
  map: '关卡地图', mapLine: '小英雄，看看你的路线图，选下一个冒险吧！',
  names: ['家庭早餐', '课堂问答', '跳绳', '超市小帮手', '拼健康餐盘', '好习惯配对'],
  level: n => `第${n}关`, done: '完成', play: '开始', locked: '未解锁',
  room: '我的房间', restart: '开始新的一天', back: '回到地图', again: '再玩一次',
  allDone: '六关全部完成啦！你是真正的健康小英雄！',
  intro: {
    4: '妈妈：帮我买东西吧！这个食物可以天天吃，还是偶尔才吃？',
    5: '爸爸：把盘子装好！先点食物，再点它该放的位置。',
    6: '老师：找出两张一样的图片，它们都是健康好习惯！',
  },
  everyday: '天天吃', sometimes: '偶尔吃', basket: n => `第 ${n} 个，共 10 个`,
  sections: { grain: '谷物 ¼', protein: '蛋白质 ¼', produce: '蔬菜和水果 ½' },
  habits: {
    toothbrush: '刷牙', droplet: '喝水', bicycle: '骑脚车',
    'jump-rope': '跳绳', 'sleep-moon': '睡得好', 'wash-hands': '洗手',
  },
  right: '对啦！真棒！', wrong: '哎呀，不是这个。', tries: n => `尝试次数：${n}`,
  mistakes: n => `错误次数：${n}`, result: '过关啦！', earned: n => `+${n} 颗星`,
};
