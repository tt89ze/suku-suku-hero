const bilingual = (en, zh) => ({ en, 'zh-CN': zh });
const option = (id, illustration, en, zh) => ({ id, illustration, label: bilingual(en, zh) });
const question = (id, prompt, options, clue, hint, explanation) => ({
  id, prompt, options, correct: options[0].id, clue, hint, explanation,
});

export const quizQuestions = [
  question('drinks', bilingual('Which drink is best when you are thirsty?', '口渴时，喝哪种饮料最好？'), [
    option('water', 'water', 'Water', '白开水'), option('soda', 'soda', 'Soda', '汽水'),
    option('bubble-tea', 'bubble-tea', 'Bubble tea', '珍珠奶茶'),
  ], 'droplet', bilingual('Think of an everyday drink with no added sugar.', '想一想，哪种日常饮料没有加糖？'),
  bilingual('Plain water replaces the water your body loses. It is a great choice when you are thirsty!', '白开水能补充身体流失的水分。口渴时，喝白开水是很好的选择！')),
  question('plate', bilingual('How much of a healthy plate should be vegetables and fruit?', '健康餐盘里，蔬菜和水果应该占多少？'), [
    option('half', 'half-plate', 'Half', '一半'), option('spoon', 'spoon', 'A small spoon', '一小勺'),
    option('none', 'breakfast-plate', 'None', '一点也没有'),
  ], 'leaf-clue', bilingual('Veggies and fruit together take up the biggest part of the plate.', '蔬菜和水果加在一起，占餐盘最大的一部分。'),
  bilingual('Fill half your plate with vegetables and fruit. The other two quarters are for grains and protein.', '餐盘的一半放蔬菜和水果，另外两个四分之一分别放主食和蛋白质食物。')),
  question('sometimes', bilingual('Which food is a sometimes food?', '哪种食物适合偶尔吃？'), [
    option('candy', 'candy', 'Candy', '糖果'), option('banana', 'banana', 'Banana', '香蕉'),
    option('cucumber', 'cucumber', 'Cucumber', '黄瓜'),
  ], 'treat-clue', bilingual('Look for a sweet treat with added sugar.', '找一找加了糖的小甜食。'),
  bilingual('Candy is a treat to enjoy sometimes. Fruit and vegetables are great everyday choices.', '糖果可以偶尔吃。水果和蔬菜适合每天吃。')),
  question('breakfast', bilingual('Why do we eat breakfast?', '我们为什么要吃早餐？'), [
    option('energy', 'sunrise', 'To get energy for the day', '为新的一天补充能量'), option('sleepy', 'pillow', 'To feel sleepy', '为了想睡觉'),
    option('unimportant', 'skipped-meal', 'It is not important', '早餐不重要'),
  ], 'school-bag', bilingual('Think about what your body needs before a morning of learning and play.', '想想看，早上学习和玩耍之前，身体需要什么？'),
  bilingual('Breakfast gives us energy to start the day, learn and play.', '早餐给我们开始一天所需的能量，帮助我们学习和玩耍。')),
  question('movement', bilingual('How long should children move every day?', '孩子每天应该活动多久？'), [
    option('sixty', 'full-clock', 'About 60 minutes', '大约60分钟'), option('five', 'short-clock', 'Five minutes', '5分钟'),
    option('no-need', 'no-clock', 'No need', '不用活动'),
  ], 'footprints', bilingual('Think of time for active play at several points in the day.', '想一想，把一天里几次运动和玩耍的时间加起来。'),
  bilingual('Aim for about 60 minutes of active play every day. You can split it into shorter times.', '每天可以活动大约60分钟，也可以分成几段来完成。')),
  question('exercise', bilingual('Which one is exercise?', '下面哪一项是运动？'), [
    option('rope', 'jump-rope', 'Skipping rope', '跳绳'), option('tv', 'tv', 'Watching TV', '看电视'),
    option('phone', 'phone', 'Playing on a phone', '玩手机'),
  ], 'footprints', bilingual('Which activity gets you up and moving your whole body?', '哪项活动会让你站起来，让全身都动起来？'),
  bilingual('Skipping rope gets your body moving and your heart beating faster.', '跳绳让身体动起来，心跳也会加快。')),
  question('food-choices', bilingual('If we eat too many sweet and oily foods, how may our body feel?', '如果甜食和油腻的食物吃得太多，身体可能会有什么感觉？'), [
    option('tired', 'slow-snail', 'Tired and slow', '觉得累，动作变慢'), option('fast', 'fast-shoe', 'Super fast', '动作变得飞快'),
    option('taller', 'height-chart', 'Taller overnight', '一夜之间长高'),
  ], 'treat-clue', bilingual('Think about how you might feel after eating more rich food than you wanted.', '想一想，吃了太多甜食或油腻食物后，身体可能有什么感觉？'),
  bilingual('You may feel sluggish or too full. Meals with a variety of foods help you get the nutrients you need.', '你可能会觉得有点累，或者太饱。吃多种食物能帮助身体得到需要的营养。')),
  question('teeth', bilingual('What helps keep our teeth healthy after meals?', '吃完饭后，什么能帮助保持牙齿健康？'), [
    option('brush', 'toothbrush', 'Brushing', '刷牙'), option('eat-candy', 'candy', 'Eating candy', '吃糖果'),
    option('skip-brush', 'tooth', 'Skipping brushing', '不刷牙'),
  ], 'tooth', bilingual('Think of a habit that helps clean food and plaque off your teeth.', '想想看，什么习惯能清洁牙齿上的食物残渣和牙菌斑？'),
  bilingual('Brushing with fluoride toothpaste helps keep teeth clean and protects them from cavities. Brush twice a day.', '用含氟牙膏刷牙能清洁牙齿，帮助预防蛀牙。每天刷牙两次。')),
  question('fruit-snack', bilingual('Which snack is a whole fruit?', '哪种点心是一个完整的水果？'), [
    option('apple', 'apple', 'A fresh apple', '新鲜苹果'), option('juice', 'apple-juice', 'Apple juice', '苹果汁'),
    option('cake', 'cake-slice', 'A slice of cake', '一块蛋糕'),
  ], 'apple', bilingual('Look for fruit you can take a bite out of.', '找一找可以直接咬一口的水果。'),
  bilingual('A fresh apple is a whole fruit snack. Its fibre helps your tummy work well.', '新鲜苹果是完整水果，可以当点心。苹果里的膳食纤维能帮助肠道正常运作。')),
  question('muscle-food', bilingual('Which food gives you protein to help muscles grow?', '哪种食物能提供蛋白质，帮助肌肉生长？'), [
    option('tofu', 'tofu', 'Tofu', '豆腐'), option('cucumber', 'cucumber', 'Cucumber', '黄瓜'),
    option('rice', 'rice', 'White rice', '白米饭'),
  ], 'tofu', bilingual('Look for the food made from soybeans.', '找一找用大豆做的食物。'),
  bilingual('Tofu is rich in protein. Your body uses protein to grow and repair muscles.', '豆腐富含蛋白质。身体用蛋白质来长肌肉，也用它来修复肌肉。')),
  question('vegetable-fibre', bilingual('What in vegetables helps you poo comfortably?', '蔬菜里的什么能帮助你顺利排便？'), [
    option('fibre', 'greens', 'Fibre', '膳食纤维'), option('salt', 'table-salt', 'Salt', '盐'),
    option('sugar', 'candy', 'Added sugar', '添加的糖'),
  ], 'leaf-clue', bilingual('It is naturally found in vegetables, fruit and beans.', '蔬菜、水果和豆类里天然就有它。'),
  bilingual('Vegetables contain fibre. Fibre helps food move through your gut.', '蔬菜含有膳食纤维。它能帮助食物在肠道里顺利移动。')),
  question('whole-grains', bilingual('Which food is a whole grain?', '哪种食物是全谷物？'), [
    option('oats', 'oats', 'Plain oats', '原味燕麦'), option('white-rice', 'rice', 'White rice', '白米饭'),
    option('white-bread', 'bread', 'White bread', '白面包'),
  ], 'oats', bilingual('Think of the grain used to make oatmeal.', '想想煮燕麦粥用的是哪种谷物。'),
  bilingual('Plain oats are whole grains. Whole grains keep all parts of the grain.', '原味燕麦是全谷物。全谷物保留了谷粒的各个部分。')),
  question('wash-hands', bilingual('How should you clean your hands before eating?', '吃饭前，应该怎样把手洗干净？'), [
    option('soap-water', 'wash-hands', 'Use soap and water', '用肥皂和水洗手'), option('water-only', 'droplet', 'Rinse with water only', '只用水冲一冲'),
    option('wipe-shirt', 'shirt', 'Wipe them on your shirt', '把手在衣服上擦一擦'),
  ], 'wash-hands', bilingual('The best choice makes bubbles as you rub your hands.', '搓手时会起泡泡的办法最有效。'),
  bilingual('Washing with soap and water helps remove germs before they get on your food.', '饭前用肥皂和水洗手，可以洗掉手上的细菌，避免它们跑到食物上。')),
  question('meal-water', bilingual('When can you have plain water with a meal?', '吃饭时，什么时候可以喝白开水？'), [
    option('any-meal', 'water', 'With any meal', '每餐都可以'), option('breakfast-only', 'sunrise', 'Only with breakfast', '只能在吃早餐时'),
    option('dinner-only', 'sleep-moon', 'Only with dinner', '只能在吃晚餐时'),
  ], 'water', bilingual('Think about all the meals you eat during the day.', '想一想你一天吃的几餐。'),
  bilingual('Plain water goes with breakfast, lunch and dinner. You can sip it between meals too.', '早、中、晚餐都可以喝白开水。两餐之间也可以喝几口。')),
  question('food-variety', bilingual('Why eat different kinds of food?', '为什么要吃不同种类的食物？'), [
    option('nutrients', 'half-plate', 'To get different nutrients', '为了得到不同的营养'), option('one-nutrient', 'rice', 'To get just one nutrient', '为了只得到一种营养'),
    option('same-taste', 'spoon', 'To make all food taste the same', '为了让食物味道都一样'),
  ], 'half-plate', bilingual('Rice, fish and vegetables each give your body different things.', '米饭、鱼和蔬菜能给身体提供不同的东西。'),
  bilingual('Different foods give you different nutrients. Eating a variety helps your body get what it needs.', '不同食物提供不同的营养。吃得多样，身体才能得到它需要的营养。')),
  question('comfortable-full', bilingual('What can you do when you feel comfortably full?', '觉得吃饱了、肚子也很舒服时，可以怎么做？'), [
    option('stop', 'breakfast-plate', 'Stop eating', '可以停下来'), option('clear-plate', 'spoon', 'Eat every bite left', '把剩下的全吃完'),
    option('extra-helping', 'rice', 'Ask for more food', '再添一份食物'),
  ], 'breakfast-plate', bilingual('Listen to what your tummy is telling you.', '留意肚子给你的信号。'),
  bilingual('It is okay to stop when you feel comfortably full. You can eat again when you feel hungry.', '吃饱了、肚子也很舒服时，就可以停下来。等饿了再吃。')),
  question('balanced-breakfast', bilingual('Which breakfast has a grain, a protein food and a fruit?', '哪份早餐有谷物、蛋白质食物和水果？'), [
    option('toast-egg-banana', 'half-plate', 'Toast, egg and banana', '吐司、鸡蛋和香蕉'), option('toast-banana', 'bread', 'Toast and banana', '吐司和香蕉'),
    option('egg-banana', 'egg', 'Egg and banana', '鸡蛋和香蕉'),
  ], 'half-plate', bilingual('Look for all three kinds of food in the same meal.', '找一找哪份早餐里三类食物都有。'),
  bilingual('Toast gives you grains, egg gives you protein, and banana adds fruit to your breakfast.', '吐司是谷物，鸡蛋提供蛋白质，香蕉是水果。')),
  question('everyday-snack', bilingual('Which everyday snack includes a vegetable?', '哪种日常点心里有蔬菜？'), [
    option('carrots', 'carrot', 'Carrot sticks', '胡萝卜条'), option('egg', 'egg', 'A boiled egg', '一个水煮蛋'),
    option('toast', 'bread', 'Plain toast', '原味吐司'),
  ], 'carrot', bilingual('Look for the crunchy orange vegetable.', '找一找橙色、咬起来脆脆的蔬菜。'),
  bilingual('Carrot sticks are a vegetable snack. Vegetables can be part of snacks as well as meals.', '胡萝卜条是蔬菜点心。蔬菜既可以在正餐吃，也可以当点心。')),
  question('strong-bones', bilingual('Which drink gives you plenty of calcium for strong bones?', '哪种饮料含有较多的钙，能帮助骨骼长得结实？'), [
    option('milk', 'milk', 'Plain milk', '原味牛奶'), option('water', 'water', 'Plain water', '白开水'),
    option('soda', 'soda', 'Fizzy soda', '汽水'),
  ], 'milk', bilingual('Look for the dairy drink.', '找一找哪种饮料是奶制品。'),
  bilingual('Milk contains calcium, which helps build strong bones. Some other foods, like yoghurt, also contain calcium.', '牛奶含钙，能帮助骨骼长得结实。酸奶等其他食物也含有钙。')),
  question('outdoor-play', bilingual('Which game gets you moving outdoors?', '哪种游戏能让你在户外动起来？'), [
    option('tag', 'fast-shoe', 'Playing tag in the park', '在公园玩追人游戏'), option('puzzle', 'school-bag', 'Doing a puzzle on a bench', '坐在长椅上拼图'),
    option('video', 'phone', 'Watching a video outside', '在户外看视频'),
  ], 'footprints', bilingual('Look for the game that gets your feet moving.', '找一找哪种游戏要动动双脚。'),
  bilingual('Playing tag gets you running and changing direction. Find a safe, open place to play.', '玩追人游戏时，你会跑动和转身。找一个安全、空旷的地方玩。')),
  question('movement-break', bilingual('After sitting for a long time, what is a good movement break?', '坐了很久后，怎样休息能让身体动一动？'), [
    option('walk', 'footprints', 'Get up and take a short walk', '站起来走一小圈'), option('sit-video', 'phone', 'Stay seated and watch a video', '继续坐着看视频'),
    option('sit-game', 'school-bag', 'Stay seated and play a board game', '继续坐着玩桌游'),
  ], 'short-clock', bilingual('A movement break gives your legs a chance to move.', '活动一下，能让双腿有机会动一动。'),
  bilingual('A short walk breaks up sitting time. You can also stand up and stretch.', '走一小圈可以打断久坐。你也可以站起来伸展一下。')),
  question('cycling-movement', bilingual('Which part of riding a bike makes your legs work?', '骑自行车时，哪个动作需要用腿出力？'), [
    option('pedal', 'bicycle', 'Pushing the pedals', '踩脚踏板'), option('bell', 'bike-bell', 'Ringing the bell', '按车铃'),
    option('steer', 'bike-handlebars', 'Turning the handlebars', '转动车把'),
  ], 'bicycle', bilingual('Think about what your feet push to move the bike.', '想一想，脚踩哪里能让自行车前进？'),
  bilingual('Pedalling uses your leg muscles and gets your body moving. Cycling counts as physical activity.', '踩脚踏板会用到腿部肌肉，让身体动起来。骑自行车算是一种运动。')),
  question('active-friends', bilingual('How can you help a friend join your skipping game?', '怎样帮助朋友加入你的跳绳游戏？'), [
    option('practise', 'jump-rope', 'Show a step and practise together', '示范一步，再一起练习'), option('watch', 'bench', 'Ask them to watch every turn', '每一轮都让对方在旁边看'),
    option('race', 'fast-shoe', 'Start a race before they are ready', '对方还没准备好就开始比赛'),
  ], 'jump-rope', bilingual('Choose something you can do together, even if your friend is new.', '想想有什么办法能让刚学的朋友也一起参与。'),
  bilingual('Taking turns and practising together makes it easier for everyone to join in and have fun.', '轮流玩、一起练，大家更容易参与，也会玩得更开心。')),
  question('cycling-helmet', bilingual('What should you wear to protect your head when cycling?', '骑自行车时，戴什么能保护头部？'), [
    option('helmet', 'bike-helmet', 'A fitted bike helmet', '合适的自行车头盔'), option('cap', 'sun-cap', 'A sun cap', '遮阳帽'),
    option('glasses', 'sunglasses', 'Sunglasses', '太阳镜'),
  ], 'bike-helmet', bilingual('Look for the hard shell with a strap under your chin.', '找一找有硬外壳、下巴底下有带子的装备。'),
  bilingual('A fitted bike helmet helps protect your head. Fasten the strap before you ride.', '合适的自行车头盔能帮助保护头部。骑车前记得扣好带子。')),
  question('enough-sleep', bilingual('How can a good night’s sleep help you at school?', '晚上睡得好，在学校会有什么帮助？'), [
    option('focus', 'school-bag', 'It helps you pay attention', '能帮助你专心'), option('skip-water', 'water', 'You no longer need water', '可以不用喝水'),
    option('skip-activity', 'footprints', 'Your body no longer needs to move', '身体不用再活动'),
  ], 'sleep-moon', bilingual('Think about how it feels to listen in class when you are well rested.', '想一想，休息够了，上课听讲时感觉怎么样？'),
  bilingual('Sleep helps your body rest and your brain get ready to learn.', '睡眠让身体休息，也让大脑为学习做好准备。')),
  question('warm-up', bilingual('How can you warm up before a running game?', '玩跑步游戏前，可以怎样热身？'), [
    option('easy-start', 'footprints', 'Walk, then jog gently', '先走一走，再慢慢跑'), option('sprint', 'fast-shoe', 'Run as fast as you can right away', '一开始就使劲快跑'),
    option('sit', 'bench', 'Sit still until the game starts', '一直坐到游戏开始'),
  ], 'footprints', bilingual('Start with easy movements and build up slowly.', '从轻松的动作开始，再慢慢加快。'),
  bilingual('An easy walk or gentle jog gets your muscles ready before faster movement.', '先轻松走一走或慢慢跑，让肌肉为接下来的快速运动做好准备。')),
  question('health-and-appearance', bilingual('Can you tell how healthy someone is by looking at them?', '只看外表，能知道一个人健不健康吗？'), [
    option('no', 'speech-help', 'No, looks do not tell the whole story', '不能，外表不能说明一切'), option('body-size', 'shirt', 'Yes, just by body size', '能，只要看体型'),
    option('height', 'height-chart', 'Yes, just by height', '能，只要看身高'),
  ], 'speech-help', bilingual('Many things about health cannot be seen.', '和健康有关的很多事情，从外表看不出来。'),
  bilingual('Bodies come in many shapes and sizes. You cannot tell a person’s health from their appearance.', '每个人的体型都可能不同。单看外表，不能判断一个人健不健康。')),
  question('growing-bodies', bilingual('What can affect how your body grows?', '哪些因素会影响身体的生长？'), [
    option('many-factors', 'height-chart', 'Family traits, food, sleep and play', '家族遗传、饮食、睡眠和活动'), option('only-food', 'breakfast-plate', 'Only the food you eat', '只有吃的食物'),
    option('only-sleep', 'pillow', 'Only how much you sleep', '只有睡眠时间'),
  ], 'height-chart', bilingual('Think about habits and things you inherit from your family.', '想想平时的生活习惯，还有从家人那里遗传来的特点。'),
  bilingual('Many things work together as you grow. They include traits passed down in families, food, sleep and being active.', '身体的生长受很多因素影响，包括家族遗传、饮食、睡眠和活动。')),
  question('body-kindness', bilingual('How can you welcome a new classmate into a game?', '怎样欢迎新同学一起玩？'), [
    option('invite', 'speech-help', 'Invite them to join', '邀请对方一起玩'), option('compare', 'height-chart', 'Compare their size with yours', '把对方的体型和自己的比一比'),
    option('exclude', 'bench', 'Leave them out because of their size', '因为体型不同就不让对方玩'),
  ], 'speech-help', bilingual('Think of a choice that helps a new friend feel welcome.', '想一想，怎样做能让新朋友感到受欢迎？'),
  bilingual('People of all shapes and sizes deserve kindness. Invite others to play and help everyone feel welcome.', '无论体型怎样，每个人都值得被友善对待。邀请别人一起玩，让大家都感到受欢迎。')),
  question('ask-health-adult', bilingual('Who can help when you have a question about your health?', '对自己的健康有疑问时，可以找谁帮忙？'), [
    option('trusted-adult', 'teacher', 'A trusted adult or a health worker', '信任的大人或医护人员'), option('online-stranger', 'phone', 'A stranger online', '网上的陌生人'),
    option('advert', 'tv', 'A person in an advert', '广告里的人'),
  ], 'teacher', bilingual('Choose someone you trust who can listen and help you get advice.', '找一个你信任、愿意听你说，也能帮你找到答案的人。'),
  bilingual('A parent, carer, teacher, doctor or nurse can listen and help you find safe answers.', '家长、照顾你的人、老师、医生或护士都可以听你说，帮你找到可靠的答案。')),
];

export const quizById = new Map(quizQuestions.map(entry => [entry.id, entry]));
