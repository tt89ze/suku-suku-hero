export default {
  title: 'Classroom quiz', progress: (number, total) => `Question ${number} of ${total}`,
  teacherPrompt: name => `${name}, what do you think?`,
  guidance: 'Look at the question on the chalkboard and choose the correct answer.', pause: '. ', stop: '.',
  retryGuidance: 'Use the hint and choose another answer.',
  hintTitle: 'A little hint', hintLead: 'Good try! Here’s a little hint.',
  tryAgain: 'Try again', correctTitle: 'You got it!', learnedTitle: 'Let’s learn together',
  learnedVoice: 'Let’s learn together.',
  correctAnswer: 'Answer', next: 'Next question', results: 'See my results',
  completion: 'Quiz complete!', encouragement: 'Well done, hero! You learned so many healthy habits today!',
  correctCount: 'Correct answers', completed: 'Questions completed', earned: 'Quiz stars earned',
  balance: 'Star balance', continue: 'See my road map',
  choose: 'Choose one answer.',
};
