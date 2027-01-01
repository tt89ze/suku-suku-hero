# Suku-Suku Hero — technical notes

Suku-Suku Hero is a bilingual educational browser game for children ages 7–9. Players design a hero, join a family breakfast, answer classroom questions, skip rope, and use stars to personalize a room. Original illustrations, spoken instructions, captions, animation, and touch-friendly interactions support developing readers.
> Detailed reference for developers, written at the team handover and extended since. Where an older table disagrees with the sections at the end, the end sections and the source code are current. Start with the [README](../README.md).


This is the **playable team-development handover baseline**, version 0.1.0, for the **CSS3313 Multimedia Technology** team assignment and the **Healthy Kids, Happy Lives** campaign. The team can use it to review and improve scoring, gameplay, educational content, and quality before final submission.

## Contents

- [Learning goals](#learning-goals)
- [Setup and commands](#setup-and-commands)
- [Architecture and file map](#architecture-and-file-map)
- [Scenes and navigation](#scenes-and-navigation)
- [Character Creator](#character-creator)
- [Level 1 — Family Breakfast](#level-1--family-breakfast)
- [Level 2 — Classroom Quiz](#level-2--classroom-quiz)
- [Level 3 — PE Class](#level-3--pe-class)
- [Reward Room](#reward-room)
- [Scoring and star economy](#scoring-and-star-economy)
- [Multimedia and bilingual support](#multimedia-and-bilingual-support)
- [Save data and progression](#save-data-and-progression)
- [Responsive UI and accessibility](#responsive-ui-and-accessibility)
- [Verification and development status](#verification-and-development-status)
- [Team development guide](#team-development-guide)
- [Troubleshooting](#troubleshooting)

## Learning goals

| Goal | How the game teaches it |
| --- | --- |
| Obesity awareness and healthy habits | The story reinforces positive routines and respectful choices. Classroom questions ask about eating, drinking, movement, and related habits. |
| Balanced eating | Breakfast introduces the Malaysian Healthy Plate through food selection, feedback, and a results comparison. The quiz reinforces the idea. |
| Daily physical activity | The classroom introduces about 60 minutes of daily movement. The skipping game builds timing and encourages activity away from the screen. |

Game energy and food portions are fictional scoring units. They represent neither calories nor a medical, nutrition, or hydration measurement. The game gives educational feedback rather than individual medical advice. Avoid messages that make body size a measure of effort or worth.

## Setup and commands

Install Git and Node.js with npm. **Node 22** is the verified development choice. The project has no custom `engines` override. Locked Vite 6.4.6 declares Node `^18.0.0 || ^20.0.0 || >=22.0.0`. The handover environment used Node **22.14.0** and npm **10.9.2**.

Once the public repository is published, clone it without a collaborator invitation.

```sh
git clone https://github.com/tt89ze/suku-suku-hero.git
cd suku-suku-hero
npm ci
npm run dev
```

Open the URL printed by Vite, usually `http://localhost:5173/`. Vite can pick the next available port. Stop the server with Ctrl+C. The game runs entirely in the browser and requires no server database, accounts, or environment secrets.

| Command | Purpose |
| --- | --- |
| `npm ci` | Install exactly the versions in [package-lock.json](../package-lock.json). |
| `npm run dev` | Run the Vite development server with live updates. |
| `npm run test` | Run the built-in Node test runner. |
| `npm run build` | Generate static production output in `dist/`. |
| `npm run preview` | Serve an existing local production build, usually on port 4173. |

## Architecture and file map

| Technology | Responsibility |
| --- | --- |
| JavaScript ES modules, HTML, CSS | Game controller, DOM interface, responsive grid layouts, and CSS animation. |
| Phaser 3.90.0 | Opening and morning artwork, camera, and canvas animation. |
| Vite 6.4.6, locked | Development server and production bundler. The configured relative base supports static subdirectories. |
| Howler 2.2.4 and Web Audio | Generated music and effects and their playback. |
| Speech Synthesis API | Browser-provided voices for automatic and replayed instructions. |
| SVG | Local illustrations, hero layers, icons, food cards, and room items. |
| Browser localStorage | Versioned saves for the current browser origin. |
| Node `node:test` and npm | Automated tests and local scripts. |

```text
suku-suku-hero/
├── index.html
├── src/
│   ├── main.js        Game shell and scene wiring
│   ├── art/           SVG artwork and icons
│   ├── characters/    Options, avatar layers, reward wearables, hands
│   ├── components/    Shared controls, caption, settings
│   ├── data/          Food, questions, prices, rule constants
│   ├── localization/  English and Simplified Chinese
│   ├── scenes/        Scene controllers, views, and artwork
│   ├── styles/        Shared and scene-specific layout
│   └── systems/       Game rules, save, assets, audio, canvas
├── tests/
├── verification/      Browser-assisted creator check
├── package.json
├── package-lock.json
├── vite.config.js
├── AGENTS.md
└── README.md
```

```mermaid
flowchart LR
  Shell["HTML and main.js"] --> Nav["Scene navigation"]
  Nav --> View["DOM controls and captions"]
  Nav --> Art["SVG artwork and Phaser canvas"]
  Nav --> Systems["Gameplay systems"]
  Data["Catalogues, rules, translations"] --> Systems
  Data --> View
  Systems --> Save["Versioned browser save"]
  Nav --> Audio["Music, effects, speech"]
```

[main.js](../src/main.js) connects the shell, local state, assets, audio, captions, and scene controllers. [navigation.js](../src/scenes/navigation.js) registers each scene ID with render and lifecycle hooks. Use its enter hook's AbortSignal for scene listeners and abort cleanup for timers or animations. The shell handles shared transitions, audio changes, and visuals behind the DOM. [assets.js](../src/systems/assets.js) coalesces local requests and hands ready assets to consumers. [canvas-size.js](../src/systems/canvas-size.js) fits the canvas to its artwork container.

| To change | Start here |
| --- | --- |
| Visual layout and scene controls | [Scene views](../src/scenes), [shared components](../src/components), [styles](../src/styles) |
| Hero appearance and hands | [options.js](../src/characters/options.js), [avatar.js](../src/characters/avatar.js), [type-artwork.js](../src/characters/type-artwork.js), [clothing-artwork.js](../src/characters/clothing-artwork.js), [hero-hand.js](../src/characters/hero-hand.js) |
| Breakfast catalogue, balance, and scoring | [breakfast-foods.js](../src/data/breakfast-foods.js), [breakfast-rules.js](../src/data/breakfast-rules.js), [breakfast system](../src/systems/breakfast.js) |
| Classroom question data and scoring | [quiz-questions.js](../src/data/quiz-questions.js), [quiz system](../src/systems/quiz.js), [classroom controller](../src/scenes/classroom.js) |
| PE timing, energy, and rewards | [pe-rules.js](../src/data/pe-rules.js), [PE system](../src/systems/pe.js), [PE controller](../src/scenes/pe.js) |
| Reward prices, ownership, and placement | [rewards.js](../src/data/rewards.js), [room system](../src/systems/reward-room.js), [room view](../src/scenes/reward-view.js) |
| Progress and star balance | [save.js](../src/systems/save.js), [journey.js](../src/systems/journey.js), [PE and balance functions](../src/systems/pe.js) |
| Audio, narration, and localisation | [audio.js](../src/systems/audio.js), [narration.js](../src/systems/narration.js), [scene-caption.js](../src/components/scene-caption.js), [localisation](../src/localization) |

## Scenes and navigation

| ID | Scene | Purpose and main interactions | Source |
| --- | --- | --- | --- |
| S0 | Welcome | Start a first game. Returning players can Continue, start a New Game with confirmation, or Edit Hero. Settings holds languages, sound, music, volume, replay, and confirmed reset. Title narration accompanies the welcome. | [Title](../src/scenes/title.js), [shell](../src/main.js) |
| S1 | Character Creator | Pick Boy or Girl, customize the live full-body preview, select a preset name, and Save My Character. Change Character Type returns to the type picker. | [Creator](../src/scenes/creator.js), [shell](../src/main.js) |
| S2 | Wake Up | Tap the alarm in the bedroom. Skip intro jumps to the table scene. | [Morning](../src/scenes/morning.js) |
| S3 | Mum Calls | Read or hear Mum's greeting. Tap Walk to the kitchen or skip the rest of the intro. | [Morning](../src/scenes/morning.js) |
| S4 | Walk to the Table | Meet Mum and Dad in the dining room and tap the glowing table to start the meal. | [Morning](../src/scenes/morning.js) |
| S5 | Family Breakfast | Select from six categories and tap the plate to eat or sip. Follow the Plate Meter, energy and bites, or Finish breakfast. | [Breakfast](../src/scenes/breakfast.js), [view](../src/scenes/breakfast-view.js) |
| S6 | Parents’ Reminders | Mum and Dad give gentle reminders at different streak thresholds. The interface highlights helpful choices. Continue eating, sipping, or finish. | [Breakfast](../src/scenes/breakfast.js) |
| S7 | Low Energy and Recovery | The hero appears sleepy. Produce can end the streak and trigger recovery. The eligible ten-action state offers one extra recovery bite or the option to finish. | [Breakfast](../src/scenes/breakfast.js), [rules](../src/systems/breakfast.js) |
| S8 | Breakfast Results | Compare the consumed plate with the Malaysian Healthy Plate, see a rating and spendable stars, review bites, and Continue to school. | [Breakfast results](../src/scenes/breakfast-view.js) |
| S9 | Classroom Question | Choose one of three illustrated answers on each of five questions. The teacher, board, progress display, captions, and narration guide the turn. | [Classroom](../src/scenes/classroom.js), [view](../src/scenes/classroom-view.js) |
| S10 | Classroom Hint | A first wrong answer opens a hint and Retry. The same answer stays disabled on the retry. | [Classroom](../src/scenes/classroom.js) |
| S11 | Explanation and Summary | See the answer and explanation, advance through the questions, review the summary, and Continue to PE. | [Classroom](../src/scenes/classroom.js) |
| S12 | PE Class | Read or hear the coach, optionally practice, start the countdown, jump in time, pause or resume, replay a round, or enter the Reward Room. | [PE](../src/scenes/pe.js), [view](../src/scenes/pe-view.js) |
| S13 | Reward Room | Use My Room, Shop, My Items, and Wardrobe. Inspect and wear items, place room objects, invite pets, or choose Play Again. | [Reward Room](../src/scenes/reward-room.js), [view](../src/scenes/reward-view.js) |

```mermaid
flowchart TD
  S0["S0 Title"] -->|Start or Edit Hero| S1["S1 Character Creator"]
  S1 -->|First save| S2["S2 Wake Up"]
  S1 -->|Edit saved| Return["Return to caller"]
  S0 -->|Confirmed New Game| S2
  S2 -->|Tap alarm| S3["S3 Mum Calls"]
  S3 -->|Walk| S4["S4 Walk to Table"]
  S2 -->|Skip| S4
  S3 -->|Skip| S4
  S4 --> S5["S5 Breakfast"]
  S5 -->|Three non-produce bites| S6["S6 Reminders"]
  S6 -->|Nine non-produce bites| S7["S7 Low energy"]
  S6 -->|Produce| S5
  S7 -->|Recovery and meal can continue| S5
  S5 --> S8["S8 Breakfast Results"]
  S6 --> S8
  S7 -->|Finish or reach applicable limit| S8
  S8 --> S9["S9 Question"]
  S9 -->|First wrong answer| S10["S10 Hint"]
  S10 -->|Retry| S9
  S9 -->|Correct or attempts used| S11["S11 Explanation and Summary"]
  S11 -->|Next question| S9
  S11 -->|Summary| S12["S12 PE"]
  S12 -->|PE replay| S12
  S12 --> S13["S13 Reward Room"]
  S13 -->|Play Again| S4
  S0 -->|Continue| Resume["Saved checkpoint"]
  S0 -->|Confirmed Reset Progress| S0
```

Home returns to S0. Continue uses the most advanced available state in this order: the visited Reward Room for the current completed journey, PE, the classroom, breakfast, then the saved morning checkpoint. Edit Hero updates the profile and returns to the caller. The reset option is in Settings and asks for confirmation.

## Character Creator

Design and colour share the relevant right-hand panel. The art updates as the player selects an option. Clothes, headwear, and facial features are layered SVG. The game uses the saved profile for the full-body hero and first-person hands and sleeves. The creator previews base choices while compatible purchased wearables remain available in gameplay.

| Slot | Choices |
| --- | --- |
| Skin | Peach, Golden, Amber, Brown, Deep brown |
| Boy hair | Short, Side sweep, Spiky crop, Short curls, Textured taper, Classic comb |
| Girl hair | Short, Side sweep, Bob, Curly, Puffs, Bun |
| Hair colours | Black, Brown, Auburn, Golden |
| Shirts and colours | Pocket tee, Polo shirt, Long-sleeve shirt, Sports top. Green, Coral, Yellow, Blue, Purple, Pink. |
| Boy pants | Casual shorts, Track shorts, Long trousers, Cargo trousers |
| Girl skirts panel | Casual shorts, Track shorts, Short dress, Long dress |
| Lower-body colours | Forest, Brick, Ochre, Slate blue, Plum, Rose |
| Shoes and colours | Sneakers, Running shoes, Slip-ons, Boots. Ivory, Jade, Coral, Denim, Lavender, Sand. |
| Boy extras | None, Explorer glasses, Neckerchief, Watch |
| Girl extras | None, Butterfly clip, Ribbon headband, Heart badge |
| Names | Ari, Mei, Rafi, Nina, Bo, Mika |

[options.js](../src/characters/options.js) stores index-based choices. [en.js](../src/localization/en.js) and [zh-CN.js](../src/localization/zh-CN.js) supply matching labels. Old v1 `style` and `color` map by index to shirt and shirt colour when needed. Missing lower-body and shoe fields get defaults. Legacy accessories are still interpreted until replaced in the creator. To extend the catalogue, append compatible entries, maintain both language arrays and both applicable art paths, and cover old and new saves with [character tests](tests/character-artwork.test.js) and [save integration tests](tests/integration.test.js). Changing the meaning or ordering of saved indices requires an explicit migration.

## Level 1 — Family Breakfast

On wider screens S5–S7 place the table controls on the left and the full-body customized hero on the right. The dining-room artwork, parents, hands, interactive plate, and illustrated foods remain in view as the layout reflows. The Game energy bar shares the top row with categories, Bites is below it, and the Plate Meter sits beneath the cards and plate. The small redundant character portrait was removed across S5–S7. The full Malaysian Healthy Plate comparison is in S8.

### Food and drink catalogue

All 60 items are sourced from [breakfast-foods.js](../src/data/breakfast-foods.js). Parentheses show game portions for foods and fictional energy per sip for drinks. Every pending drink adds one unit to the live Drinks line when selected.

| Category | Choices and value |
| --- | --- |
| Grains | Rice (3) · Noodles (3) · Bread (2) · Oats (3) · Corn (2) · Chapati (2) · Pita bread (2) · Pasta (3) · Rice cake (2) · Steamed bun (2) |
| Protein | Chicken (3) · Fish (3) · Egg (2) · Tofu (2) · Beef (3) · Prawns (2) · Lentils (2) · Chickpeas (2) · Peanuts (2) · Tempeh (2) |
| Veggies | Leafy greens (3) · Cucumber (2) · Carrot (2) · Broccoli (2) · Cabbage (2) · Pumpkin (2) · Green beans (2) · Cauliflower (2) · Bell pepper (2) · Eggplant (2) |
| Fruit | Watermelon (3) · Banana (2) · Apple (2) · Orange (2) · Grapes (2) · Mango (2) · Pineapple (2) · Papaya (2) · Guava (2) · Dragon fruit (2) |
| Others | Cupcake (2) · Fries (2) · Cookie (2) · Doughnut (2) · Candy (2) · Chocolate (2) · Ice cream (2) · Potato chips (2) · Cake (2) · Jelly (2) |
| Drinks | Water (5) · Soda (0) · Milk (5) · Soy milk (5) · Orange juice (3) · Apple juice (3) · Coconut water (3) · Barley water (3) · Chocolate milk (2) · Lemon water (3) |

### Play, energy, and reminders

1. Choose a category and item. The hero brings the item to the plate. Selecting a different item replaces the pending choice.
2. Tap the plate to eat or sip. The item is recorded, the feedback and counters update, and the pending item clears. The live Plate Meter previews pending items, while S8 shows consumed portions only. The live Bites counter and Game energy also preview the pending drink. Finishing while an item is still pending awards no bite for that item.
3. A fresh journey starts with zero Game energy. For consumed foods let `G` be grain portions, `P` protein, `V` vegetables plus fruit, and `O` Others. Set `base = max(8, G + P + V + O)`. Base energy is `round(100 × (min(G/base, 0.25) + min(P/base, 0.25) + min(V/base, 0.50)))`. Drinks are outside the denominator. Add applicable drink bonuses. If the food score is less than 100 the combined value is capped at 99. A balanced food score of 100 stays at 100. S8 keeps the final energy in the receipt for PE.
4. Three consecutive non-produce food bites trigger Mum, six trigger Dad, and nine trigger low energy in S7. Produce resets the streak. Drinks consume an action without increasing or resetting the streak.
5. The normal meal has ten actions. If the tenth action is the ninth consecutive non-produce bite and the preceding streak was eight, S7 remains open for **one optional eleventh action**, limited to fruit or vegetables. This handles the case where reaching the limit used to skip the recovery choice. Finish breakfast can close it immediately. The same eligibility predicate is used on reload. The result is recorded once per meal ID.

The balance rule for **rating** uses `V / (G + P + V)`, with zero when the denominator is empty. It uses consumed portions only. See the [scoring table](#scoring-and-star-economy) for exact thresholds. The educational plate is one quarter grains, one quarter protein, and one half vegetables and fruit. Its proportions serve a different purpose from the game's rating cutoffs.

Maintain item IDs, portion weights, localized names, and artwork together when editing [the catalogue](../src/data/breakfast-foods.js) and [asset registration](../src/systems/breakfast-assets.js). Use [breakfast rules](../src/data/breakfast-rules.js) for thresholds and [breakfast system](../src/systems/breakfast.js) for `mealStats`, `mealEnergy`, `canEat`, `hasRecoveryBite`, `rateBreakfast`, and `finishBreakfast`. [Breakfast view](../src/scenes/breakfast-view.js) displays these results.

## Level 2 — Classroom Quiz

Each newly generated journey draws five distinct questions from the 30-question data bank. `createQuiz` uses Fisher–Yates shuffling for both the question pool and the three answer IDs per selected question. The initial draw, order, attempts and retry position are stored with the meal ID. Retry, language changes, and Continue keep that order. A first wrong answer opens the hint. Retry keeps the tried option disabled. A correct answer or second wrong answer opens the explanation. The summary counts a first- or second-attempt success as correct and shows the total stars before PE.

### All bilingual questions

The table shows each prompt and its correct answer. All three illustrated options, clues, hints, and explanations for each language are in [quiz-questions.js](../src/data/quiz-questions.js).

| ID | English question | 简体中文问题 | Correct answer |
| --- | --- | --- | --- |
| 1. `drinks` | Which drink is best when you are thirsty? | 口渴时，喝哪种饮料最好？ | Water / 白开水 |
| 2. `plate` | How much of a healthy plate should be vegetables and fruit? | 健康餐盘里，蔬菜和水果应该占多少？ | Half / 一半 |
| 3. `sometimes` | Which food is a sometimes food? | 哪种食物适合偶尔吃？ | Candy / 糖果 |
| 4. `breakfast` | Why do we eat breakfast? | 我们为什么要吃早餐？ | To get energy for the day / 为新的一天补充能量 |
| 5. `movement` | How long should children move every day? | 孩子每天应该活动多久？ | About 60 minutes / 大约60分钟 |
| 6. `exercise` | Which one is exercise? | 下面哪一项是运动？ | Skipping rope / 跳绳 |
| 7. `food-choices` | If we eat too many sweet and oily foods, how may our body feel? | 如果甜食和油腻的食物吃得太多，身体可能会有什么感觉？ | Tired and slow / 觉得累，动作变慢 |
| 8. `teeth` | What helps keep our teeth healthy after meals? | 吃完饭后，什么能帮助保持牙齿健康？ | Brushing / 刷牙 |
| 9. `fruit-snack` | Which snack is a whole fruit? | 哪种点心是一个完整的水果？ | A fresh apple / 新鲜苹果 |
| 10. `muscle-food` | Which food gives you protein to help muscles grow? | 哪种食物能提供蛋白质，帮助肌肉生长？ | Tofu / 豆腐 |
| 11. `vegetable-fibre` | What in vegetables helps you poo comfortably? | 蔬菜里的什么能帮助你顺利排便？ | Fibre / 膳食纤维 |
| 12. `whole-grains` | Which food is a whole grain? | 哪种食物是全谷物？ | Plain oats / 原味燕麦 |
| 13. `wash-hands` | How should you clean your hands before eating? | 吃饭前，应该怎样把手洗干净？ | Use soap and water / 用肥皂和水洗手 |
| 14. `meal-water` | When can you have plain water with a meal? | 吃饭时，什么时候可以喝白开水？ | With any meal / 每餐都可以 |
| 15. `food-variety` | Why eat different kinds of food? | 为什么要吃不同种类的食物？ | To get different nutrients / 为了得到不同的营养 |
| 16. `comfortable-full` | What can you do when you feel comfortably full? | 觉得吃饱了、肚子也很舒服时，可以怎么做？ | Stop eating / 可以停下来 |
| 17. `balanced-breakfast` | Which breakfast has a grain, a protein food and a fruit? | 哪份早餐有谷物、蛋白质食物和水果？ | Toast, egg and banana / 吐司、鸡蛋和香蕉 |
| 18. `everyday-snack` | Which everyday snack includes a vegetable? | 哪种日常点心里有蔬菜？ | Carrot sticks / 胡萝卜条 |
| 19. `strong-bones` | Which drink gives you plenty of calcium for strong bones? | 哪种饮料含有较多的钙，能帮助骨骼长得结实？ | Plain milk / 原味牛奶 |
| 20. `outdoor-play` | Which game gets you moving outdoors? | 哪种游戏能让你在户外动起来？ | Playing tag in the park / 在公园玩追人游戏 |
| 21. `movement-break` | After sitting for a long time, what is a good movement break? | 坐了很久后，怎样休息能让身体动一动？ | Get up and take a short walk / 站起来走一小圈 |
| 22. `cycling-movement` | Which part of riding a bike makes your legs work? | 骑自行车时，哪个动作需要用腿出力？ | Pushing the pedals / 踩脚踏板 |
| 23. `active-friends` | How can you help a friend join your skipping game? | 怎样帮助朋友加入你的跳绳游戏？ | Show a step and practise together / 示范一步，再一起练习 |
| 24. `cycling-helmet` | What should you wear to protect your head when cycling? | 骑自行车时，戴什么能保护头部？ | A fitted bike helmet / 合适的自行车头盔 |
| 25. `enough-sleep` | How can a good night’s sleep help you at school? | 晚上睡得好，在学校会有什么帮助？ | It helps you pay attention / 能帮助你专心 |
| 26. `warm-up` | How can you warm up before a running game? | 玩跑步游戏前，可以怎样热身？ | Walk, then jog gently / 先走一走，再慢慢跑 |
| 27. `health-and-appearance` | Can you tell how healthy someone is by looking at them? | 只看外表，能知道一个人健不健康吗？ | No, looks do not tell the whole story / 不能，外表不能说明一切 |
| 28. `growing-bodies` | What can affect how your body grows? | 哪些因素会影响身体的生长？ | Family traits, food, sleep and play / 家族遗传、饮食、睡眠和活动 |
| 29. `body-kindness` | How can you welcome a new classmate into a game? | 怎样欢迎新同学一起玩？ | Invite them to join / 邀请对方一起玩 |
| 30. `ask-health-adult` | Who can help when you have a question about your health? | 对自己的健康有疑问时，可以找谁帮忙？ | A trusted adult or a health worker / 信任的大人或医护人员 |

Questions cover food groups, water, breakfast, activity, hygiene, and supportive everyday habits. Each entry has a stable `id`, bilingual `prompt`, three `options` with their own unique IDs, labels and illustration IDs, a `correct` ID, a `clue`, a bilingual `hint`, and a bilingual `explanation`. In the current data helper the first authored option is correct, and the runtime shuffles it. When adding a question, supply both languages, three distinct options and illustrations, and exactly one correct answer. Register required artwork in [quiz-assets.js](../src/systems/quiz-assets.js). Keep existing IDs stable to preserve active saves.

[quiz.js](../src/systems/quiz.js) owns selection and scoring. [classroom.js](../src/scenes/classroom.js) builds the shared narration and caption line for S9–S11, using the shuffled answer order on the question, the hint on retry, and the explanation on the outcome. [Classroom view](../src/scenes/classroom-view.js) renders those states, and [quiz-en.js](../src/localization/quiz-en.js) and [quiz-zh-CN.js](../src/localization/quiz-zh-CN.js) hold their interface text.

## Level 3 — PE Class

The coach introduces active play. Players can practice three swings, then start a five-second countdown and a 30-second scored round. Tap **Jump** as the rope reaches the ground. Space is an optional keyboard shortcut during play. The saved hero jumps between two rope swingers.

| Parameter | Current rule |
| --- | --- |
| Rope cycle and ground cue | 1,800 ms per cycle. Ground at 900 ms. |
| Valid input | 600–1,200 ms inclusive, once per cycle and outside the input lock. |
| Successful jump | +1 jump. In a scored round, +10 game energy up to 100. |
| Missed jump | Removes one jump in a scored round. Restarts the scored rope rhythm. Practice keeps its three cue slots. |
| Energy entering PE | Last breakfast energy from the receipt, reconstructed for older saves. Fallback 100 if no usable meal is supplied. |
| Pause and Continue | Pausing freezes the round. Restored active sessions start paused. Checkpoints are written during play and on pause, scoring actions, and exit. |
| Results | Round stars depend on successful jumps. A PE replay is a new scored round. A full-journey bonus is available once per completed journey. |

[pe-rules.js](../src/data/pe-rules.js) centralizes timing, difficulty window, practice cycles, duration, energy, award thresholds, and bonus. [pe.js](../src/systems/pe.js) uses `peFrame`, `jumpPe`, `peReward`, and `finishPe` as the authority. [PE controller](../src/scenes/pe.js) and [artwork](../src/scenes/pe-artwork.js) use the frame data for timing and visuals.

## Reward Room

- **My Room** shows the saved personalized room and hero.
- **Shop** lists all items, prices and filters. Inspecting an item presents a confirmation. Insufficient stars prevent purchase, and owned items cannot be purchased again. A successful purchase stores the item ID and the amount paid in one receipt.
- **My Items** lists ownership and the actions appropriate to the item, including place, invite, preview, and return.
- **Wardrobe** offers wearable previews and controls to wear or restore base equipment. Preview and cancel leave the saved look intact. A confirmed Wear action persists equipment. A hair accessory and a hat share the headwear layer. Compatible base extras, pants, and shoes can remain visible with purchased clothing.
- The 16 wearables have Boy and Girl forms. The inspection/try-on dialog uses the current customized hero for wearable previews. The seven standalone rewards use their own item artwork. Ownership is shared across character types.
- Decorations and plants can be placed using highlighted surfaces or keyboard nudge controls, or repositioned by dragging once placed. Return to My Items removes the placement. Positions are normalized to the room illustration and validated against item-specific surfaces. Kitten and Puppy can both be invited, move autonomously, and be dismissed separately.

### Complete shop catalogue

| Category | English name | 简体中文 | Price in stars |
| --- | --- | --- | ---: |
| Hair accessory | Colourful hair clip | 彩色发夹 | 5 |
| Hair accessory | Rainbow headband | 彩虹发箍 | 10 |
| Hair accessory | Star hair clip | 星星发夹 | 10 |
| Hair accessory | Flower hair accessory | 花朵发饰 | 15 |
| Hair accessory | Leaf hair clip | 叶子发夹 | 10 |
| Hair accessory | Sunshine headband | 阳光发箍 | 15 |
| Outfit | Sporty outfit | 运动服 | 20 |
| Outfit | Casual outfit | 休闲服 | 20 |
| Outfit | Adventure outfit | 探险服 | 25 |
| Outfit | Superhero outfit | 超级英雄服 | 30 |
| Outfit | Ocean jersey | 海浪运动衫 | 20 |
| Outfit | Sunset jacket | 晚霞夹克 | 25 |
| Hat | Baseball cap | 棒球帽 | 10 |
| Hat | Bucket hat | 渔夫帽 | 15 |
| Hat | Hero cap | 英雄帽 | 20 |
| Hat | Berry beanie | 莓果针织帽 | 15 |
| Decoration | Colourful rug | 彩色地毯 | 10 |
| Decoration | Healthy Hero poster | 健康小英雄海报 | 10 |
| Decoration | Teddy bear | 泰迪熊 | 15 |
| Plant | Small potted plant | 小盆栽 | 10 |
| Plant | Sunflower plant | 向日葵盆栽 | 15 |
| Pet | Kitten | 小猫 | 30 |
| Pet | Puppy | 小狗 | 35 |

[rewards.js](../src/data/rewards.js) defines prices, artwork IDs, slots and surfaces. [reward-wearables.js](../src/characters/reward-wearables.js) provides wearable artwork and [reward-artwork.js](../src/scenes/reward-artwork.js) renders the room and pets. [Room controller](../src/scenes/reward-room.js) manages dialogs. [Room system](../src/systems/reward-room.js) validates transactions and approved placements before persisting them.

Purchases, compatible equipment, placed objects, plants, and invited pets are permanent profile state across New Game, Play Again, Home and Continue, reload, hero editing, and language changes. Removed items stay in inventory without a placement. Dismissed pets stay out of the room. Confirmed Reset Progress clears permanent room data.

## Scoring and star economy

| Component | Current rule | Authoritative source |
| --- | --- | --- |
| Meal energy | 0–100 fictional gameplay points based on plate balance and sip bonuses. These points carry into PE. | [breakfast system](../src/systems/breakfast.js) `mealEnergy` |
| Breakfast rating and award | 1 rating star and 10 spendable stars below 20% produce. 2 and 20 at 20% or higher unless the 3-star rule applies. 3 and 30 at 40% or higher with grains, protein and produce each present. The denominator excludes Others and Drinks. | [breakfast rules](../src/data/breakfast-rules.js), [breakfast system](../src/systems/breakfast.js) `rateBreakfast`, `finishBreakfast` |
| Classroom question awards | 10 for first-attempt correct, 5 for second-attempt correct, 2 after two wrong answers, and 0 for an unresolved question. Five resolved questions yield 10–50 stars. | [quiz system](../src/systems/quiz.js) `roundScore`, `quizStats` |
| PE round | 0–2 jumps: 5 stars. 3–5: 10. 6–9: 15. 10+: 20. A new scored replay may earn a new round reward. | [PE rules](../src/data/pe-rules.js), [PE system](../src/systems/pe.js) `peReward`, `finishPe` |
| Journey completion | +10 stars once when all three completed levels match the journey. Revisiting the Reward Room does not award it again. | [PE system](../src/systems/pe.js) `peJourney`, `finishPe` |
| Spendable balance | Nonnegative sum of carried purchase-cost carryover, breakfast awards, quiz awards, PE awards and completion bonus, minus saved purchase receipt prices. | [PE system](../src/systems/pe.js) `earnedStars`, `spentStars`, `starBalance` |
| Purchases and new runs | Purchase confirmation deducts the current price by saving a receipt. New Game and Play Again clear spendable stars by carrying forward only the amount needed to offset prior purchase costs. | [room system](../src/systems/reward-room.js) `confirmPurchase`, [journey system](../src/systems/journey.js) `beginJourney` |

For example, 2 grain, 2 protein and 4 produce portions bring food-only energy to 100 and earn a 3-star breakfast rating worth 30 spendable stars. A five-question quiz with three first-attempt successes, one second-attempt success, and one question missed twice earns 37 stars. Add 15 for a six-jump PE round and 10 for the first completion of that journey to reach 92 stars before purchases. Buying a 10-star item leaves 82. Starting a new journey leaves the item owned and begins with a spendable balance of zero.

When changing scores, update the originating system and its tests. Check that results, balances, retries, old saves, purchase receipts, New Game, and Play Again agree. Keep educational messages consistent with the new rules.

## Multimedia and bilingual support

[Local illustrations](../src/art) and [character layers](../src/characters) provide the scene backgrounds, food and reward artwork, full-body and first-person views. Phaser animates the opening and morning objects. SVG, CSS, DOM animations, and animation frames support blinks, waving, food transitions, chewing and sipping, quiz feedback, rope timing, celebrations, and pet roaming.

[Audio](../src/systems/audio.js) uses procedural music and sound effects with Howler playback. Music and Sound Effects have independent controls and Settings includes volume. [Narration](../src/systems/narration.js) queues speech until the browser recognizes user activation, selects English or Mandarin voices when available, and cancels stale speech. Settings offers **Replay Current Narration**. Voices depend on the browser and operating system. Captions remain visible when speech is unavailable.

[Localisation index](../src/localization/index.js) assembles English (`en`) and Simplified Chinese (`zh-CN`) message dictionaries. Shared UI is in [en.js](../src/localization/en.js), [zh-CN.js](../src/localization/zh-CN.js), and [refine.js](../src/localization/refine.js). Breakfast, classroom, PE, and reward UI have feature-specific language files. Catalogue records contain both labels. Update both languages together and derive narration and visible captions from the same scene text. Check pronunciation and intelligibility with the intended browser voices before final submission.

The project artwork is represented by local editable SVG and code. The inspected runtime uses procedural audio and browser-installed fonts and voices. Third-party packages arrive through npm and retain their own licence terms. No project-level open-source licence is declared.

## Save data and progression

[save.js](../src/systems/save.js) reads key `suku-suku-hero` at schema version **1**. The payload includes the base hero, confirmed-profile flag, language and audio settings, journey ID and progress, active meal and last receipt, quiz rounds and attempts, a paused-restorable PE session or receipt, and permanent room flags, purchases, equipment, normalized placements and pet invitations. The journey owns the morning checkpoint. Later checkpoints are derived from saved feature state.

| Action | Journey | Stars | Character, ownership and room |
| --- | --- | --- | --- |
| Continue | Resume saved progression, including the visited Reward Room for the current journey. | Preserved. | Preserved. |
| New Game | Start at S2 with a fresh journey. | Reset spendable balance. | Keep hero, settings, owned items, compatible equipment, room and pets. |
| Play Again | Start at S4 with a fresh journey. | Reset spendable balance. | Keep the same permanent customization. |
| Edit Hero | Return to the caller after saving the edited hero. | Preserved. | Update base appearance. Keep inventory, compatible equipment, room and pets. |
| Browser reload | Start at the title and use Continue. | Restore saved awards and receipts. | Restore from current browser origin. |
| Confirmed Reset Progress | Return to a fresh title state. | Clear journey stars and purchase receipts. | Clear hero customization, inventory, equipment, room and pets. Language and audio preferences are retained. |

Restore validates IDs, indices, counts, ownership and coordinates. Missing or invalid saves fall back safely, and the old single-pet field can restore into multi-pet data. The save function catches unavailable storage and returns failure. The room rejects transactions that could not persist. Other paths differ in the feedback they give when storage fails and need a final cross-scene check. Meals and PE sessions guard against repeated awards. Quiz rewards are derived from restored attempts. Browser data stays on the same device/profile and origin, including the protocol, host and port. A clone contains source code and no browser save data.

## Responsive UI and accessibility

The full-viewport shell and responsive scene layouts support touch and mouse. Native buttons, keyboard focus, captions, and reduced-motion rules support different ways to play. PE also supports Space. The artwork tracks the scene area while the breakfast split composition reflows for narrow portrait. Some smaller layouts use vertical scrolling to keep controls reachable.

| Target | Viewport |
| --- | --- |
| Mobile portrait | 390 × 844 |
| Mobile landscape | 844 × 390 |
| Tablet portrait | 768 × 1024 |
| Tablet landscape | 1024 × 768 |
| Laptop | 1366 × 768 |
| Desktop | 1920 × 1080 |

These are Chrome viewport targets. Prior targeted checks used emulation, including the six sizes for S6 and S7 after the profile-icon removal. Physical-device coverage, cross-browser coverage, and formal accessibility conformance remain open.

## Verification and development status

```sh
npm run test
npm run build
```

**Handover checks:** 77 Node tests passed, with no failures or skips. The production build succeeded with Vite's warning that the main JavaScript chunk exceeds 500 kB minified.

**Local portability check:** A separate temporary directory containing only the handover files completed a fresh `npm ci`, all 77 tests, and a production build.

**Chrome DevTools smoke test:** An isolated profile exercised the title, Girl Character Creator, breakfast with the full-body hero, Home and Continue, English-to-Simplified-Chinese switching, classroom hint and retry through the summary, PE start, pause, resume and results, and the 23-item Reward Room with a customized wearable preview. Chrome reported a form-field `id`/`name` advisory. The flow showed no JavaScript errors or failed requests. Audible pronunciation, broader save-failure messaging, and physical-device behavior remain to be tested.

The tests cover creator and layered artwork, breakfast balance and recovery, question integrity and randomisation, quiz scoring, PE timing and rewards, reward transactions and room persistence, save compatibility, narration, localisation, and scene wiring. [Browser creator check](../verification/character-creator-browser.js) is an optional DevTools helper for an isolated Vite tab. Import it in the console and call `checkCreatorViewport()`. The development URL query `?scene-test` opens the canvas and asset integration scene. These checks complement `node:test`.

| Work | Baseline status |
| --- | --- |
| Phases 1–4 | Foundation, title and design system, Character Creator, and morning introduction implemented. |
| Phase 5 | Breakfast and results implemented, including drink energy, optional S7 recovery, split-screen full-body hero, updated meter layout, and portrait removal. |
| Phase 6 | 30-question bilingual quiz with randomized rounds, matching captions, and hints implemented. |
| Phase 7 | Playable PE rhythm game and scoring implemented. |
| Phase 8 | Reward Room, character-specific previews, and permanent room customization implemented. |
| S0–S13 refinements | Fullscreen presentation, bilingual captions, and targeted gameplay and UI corrections are part of the current baseline. This smoke test is narrower than a full application audit. |
| Phase 9 | Final multimedia and bilingual verification, including audible pronunciation, audio quality, and caption pacing. |
| Phase 10 | Verify browser shutdown/reopen, storage-failure feedback, legacy saves and cross-journey progression more broadly. |
| Phase 11 | Cross-browser and physical-device QA, accessibility and child usability testing, and performance profiling on target hardware. |
| Phase 12 | Final build, acceptance evidence, and team handover for submission. |

The team can review scoring or add agreed features on separate branches. Keep improvements to the bundle size, physical-device checks, and final deployment decisions in later work.

## Team development guide

Review [AGENTS.md](../AGENTS.md) before using a coding assistant or changing project conventions. Keep `main` stable and branch from its latest version.

```sh
git switch main
git pull --ff-only origin main
git switch -c feature/scoring-improvements
# Make changes and review the diff.
npm run test
npm run build
git status
git add <changed-files>
git commit -m "Improve gameplay scoring"
git push -u origin feature/scoring-improvements
```

Replace `<changed-files>` with the reviewed paths. Example branches include `feature/new-gameplay-features`, `fix/responsive-layout`, `fix/save-progression` and `docs/project-documentation`. Open a pull request into `main` with scope, verification evidence, and any compatibility or translation notes. Have teammates review and merge agreed changes. After merging, switch to `main` and pull with `--ff-only` again.

Public visibility permits reading and cloning. Direct pushes require write access. The owner can go to the repository's **Settings → Access → Collaborators**, choose **Add people**, and select the teammate's confirmed GitHub username. The teammate accepts the invitation before pushing a branch. Contributors without write access can push to a fork and open a pull request to upstream. The team can agree on a protection rule or ruleset for `main` before enabling it. [GitHub collaborator instructions](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/repository-access-and-collaboration/inviting-collaborators-to-a-personal-repository)

Keep unrelated functionality outside a change, use the authoritative gameplay system, maintain both languages and all target layouts, and add targeted tests for changed behavior. Check saved IDs and purchase prices before changing an existing catalogue. Update this README when behaviour changes. Keep credentials, private documents, local screenshots, and personal browser data outside version control.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| Node or npm command missing | Install Node.js with npm, reopen the terminal, and check `node -v` and `npm -v`. |
| Dependency install fails | Confirm that both package files are present, use Node 22, and check access to the npm registry. Keep the lockfile unless the team intends a dependency change. |
| Port already in use | Use the URL Vite prints. A change of port is a separate save origin. |
| Narration silent | Interact with the page first, confirm the chosen language and an installed compatible voice, and try Replay Current Narration. Use the visible caption while diagnosing speech. |
| Existing save interferes with a test | Use a separate browser profile or isolated context. Confirmed Reset Progress clears the current profile's hero, rewards, and journey. |
| Vite warns about chunk size | Check the exit status. The current bundle warning is tracked for later optimisation. |
| Conflict or push denied | Fetch upstream, resolve conflicts on a feature branch with the relevant teammate, and use normal Git history. Confirm write access or use a fork. |

## Optional backend (Docker + ngrok) and Vercel

The game works without a backend. When `VITE_API_URL` is set, each save is also backed up anonymously (random ID, game state, quiz scores). It is a backup and class statistics only; progress is not restored from the server.

1. Copy `.env.example` to `.env`; set `ALLOWED_ORIGINS` (your Vercel address) and a long random `TEACHER_KEY`.
2. `docker compose up -d --build`
3. `ngrok http 8787` (use your account's static domain with `--url` so the address does not change).
4. In Vercel, import this repository, add the environment variable `VITE_API_URL` with the ngrok address, and deploy. Redeploy whenever that address changes.
5. Class statistics: `GET <ngrok address>/api/stats` with header `Authorization: Bearer <TEACHER_KEY>`.

The computer running Docker and ngrok must stay on. The backend stores no names, accounts or IP addresses; ngrok, as the relay, handles visitors' IP addresses.

## Levels 4-6 and road map

After the Reward Room, the Road map opens three more levels: Supermarket helper (4), Build a plate (5) and Habit match (6). Only the best result of each level counts. Gameplay is first person. Missed or mistimed jumps in a scored PE round now remove one jump. Narration uses a different voice and pitch per speaker and reads each automatic line once per visit; voice quality depends on the browser (Microsoft Edge offers the most natural voices).

PE also offers football and basketball, and a round ends as soon as energy is full (skipping needs at least 5 jumps). Breakfast shows the hero in a mirror; 4 or more sweets, fried snacks or sugary drinks make the hero clearly rounder; the level is still passed. The road map opens after PE and shows the hero's progress.

The road map is the hub: it opens after the morning intro, each finished level unlocks the next with an animation, and levels 1 to 3 return to it. Skipping rope is first person: the player holds the rope, looks around with the mouse or a finger, and jumps with Space or the Jump button.

Football and basketball are drag-and-release games (arrow keys and Space also work) with a moving goalkeeper or hoop. Skipping rope shows only the player's hands.

The road map is drawn as a winding path (wide on landscape screens, tall on portrait ones) with the hero standing at the next level.

Each of the six levels has its own opening animation (tap to skip) and its own moving icon on the map. Both are off when the device asks for reduced motion.

Before each level a family member, the teacher or friends walk in and invite the child; the level starts after "Let's go".

## Depth and clarity pass

- Artwork has top-lit shading; screens have raised panels, a tilted road map, scene transitions and confetti (src/styles/depth.css, src/systems/depth.js).
- Skipping shows a shrinking ring that turns green when it is time to jump.
- Each sometimes food visibly rounds the hero in the mirror; level 3 can be replayed after passing.

## Raster backgrounds

The eight scene backgrounds are shipped as 2400px-wide WebP pictures (quality 80, about 15-60 KB each) with paper grain and soft light. Their SVG files are the editable originals; run `node scripts/render-backgrounds.mjs` after changing one (needs Microsoft Edge and ffmpeg). Characters, food and interface art stay as SVG.
