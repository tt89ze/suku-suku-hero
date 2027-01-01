const tapJump = 'Tap the Jump button when the rope reaches your feet.';

export default {
  title: 'PE class', lead: 'Skip to the rhythm',
  welcome: `Coach: Time for PE! Kids should move for 60 minutes every day. Let’s skip! ${tapJump}`,
  groundTip: tapJump, shortLesson: '60 minutes of activity a day',
  lesson: 'Aim for about 60 minutes of activity each day. Run, dance, cycle or play outside.',
  realPlay: 'This game is for practice. Make time to move and play in real life too!',
  practice: 'Practice', practiceAgain: 'Practice again', start: 'Start game', practiceDone: 'Practice complete!',
  practiceProgress: (n, total) => `Practice ${n} of ${total}`,
  practiceTip: 'Wait for the green cue, then tap the Jump button. Try three swings!',
  ready: 'Get ready', jumpNow: 'Jump now!', watch: 'Watch the rope', jump: 'JUMP!',
  success: 'Nice jump!', miss: 'Oops, too early or too late! -1',
  missedCycle: 'You missed the rope! -1',
  pause: 'Pause', paused: 'Paused', resume: 'Resume', time: 'Time left', score: 'Jumps',
  pausedTip: `Paused. ${tapJump}`,
  energy: 'Game energy', energyNote: 'Energy is a game meter.',
  results: 'PE results', reward: 'PE stars earned', bonus: 'Journey bonus', balance: 'Star balance',
  praise: 'Great effort, hero! Moving and playing every day helps keep our bodies healthy!',
  praiseFull: 'Wow, you are so strong! Your energy is full again!',
  replay: 'Play PE again', room: 'See my road map', points: 'Points', football: 'Football', basketball: 'Basketball',
  waiting: 'The Reward Room is coming in the next update. Your results and stars are saved.',
  coach: 'PE coach', keyHint: '⌨️ Press Space to jump · 🖱️ Move the mouse to look around',
};
