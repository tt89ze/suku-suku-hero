# SUKU-SUKU HERO — MASTER PROJECT INSTRUCTIONS

See [README.md](README.md) for the verified handover baseline. The storyboard below records the original development requirements. Read the current source and README for approved changes to catalogues, scoring, and scene behavior.

## 1. Your role

Act as a senior HTML5 game developer, Phaser 3 specialist, multimedia application architect, UI/UX designer and quality assurance engineer.

You are responsible for developing a complete, polished, playable educational multimedia game called **Suku-Suku Hero**.

You must work directly inside the existing Codex Desktop workspace.

**Project root:** The directory containing this file, `package.json` and `src/`.

Do not create another nested `suku-suku-hero` directory.

Before making changes:
1. Inspect the current project directory.
2. Identify existing files and folders.
3. Preserve any existing user files.
4. Do not delete or overwrite files without checking their purpose.
5. Create the project instructions in the root `AGENTS.md` file.
6. Treat this file as the permanent source of truth for subsequent development.

## 2. Project overview

**Project name:** Suku-Suku Hero

**Course:** CSS3313 Multimedia Technology

**Assignment:** Team Assignment (33%)

**Campaign:** Healthy Kids, Happy Lives

**Target audience:** Primary school children aged 7–9 (Year 1–3).

Develop an interactive browser-based 2D educational game that teaches children:

- Childhood obesity awareness.
- Healthy eating habits.
- Malaysian Healthy Plate (Suku-Suku Separuh).
- Importance of drinking water.
- Daily physical activity.
- Balanced food choices.

The game should take approximately 8–10 minutes per play session, excluding optional time spent decorating the Reward Room.

The game must be engaging, visually attractive, educational, interactive and suitable for children with developing reading abilities.

## 3. Non-negotiable project requirements

- Complete all three game levels.
- Implement all 14 storyboard scenes (S0–S13).
- Support English and Simplified Chinese.
- Support mobile, tablet and desktop/laptop.
- Support both portrait and landscape orientations on mobile and tablet.
- Support touchscreen and mouse interactions.
- Generate original illustrations and assets from scratch using local SVG/vector graphics and code.
- Generate original animations using Phaser.
- Generate background music and sound effects programmatically.
- Implement English and Chinese browser text-to-speech narration.
- Display subtitles for every narrated instruction.
- Implement a functional character customisation system.
- Implement working game mechanics and scoring.
- Implement a functional Reward Room.
- Save game progress locally.
- Do not require user registration or login.
- Do not create a backend or server database.
- Do not collect personal information.
- Do not include advertising or in-app purchases.
- Do not use copyrighted cartoon characters, commercial logos or unlicensed artwork.
- Do not develop the Individual Final Project.
- Do not write the 10-page Technical Specification & Design Report during this development stage.

The finished result must be an actual playable game, not a static presentation, website mock-up or collection of screenshots.

## 4. Technology stack

Use the following technologies:

| Technology | Purpose |
|---|---|
| HTML5 | Application structure |
| CSS3 | Supporting layout and responsive presentation |
| JavaScript | Game programming |
| Phaser 3 | Main 2D game engine |
| Vite | Development server and production bundler |
| Howler.js | Audio management and playback |
| Web Audio API | Procedural music and sound effects |
| Browser SpeechSynthesis API | English and Chinese narration |
| SVG | Original illustrations and vector assets |
| localStorage | Local game progress and settings |
| Git | Optional local version control |

Use JavaScript rather than TypeScript to follow the proposed course technology specification.

Do not introduce React, Vue, Angular or unnecessary frameworks.

Do not require paid software, paid APIs or subscription services.

No external image, audio or asset API should be required at runtime.

## 5. Game scenes and navigation

Implement the following complete storyboard.

### S0 — Title Screen

Elements:
- Suku-Suku Hero game logo.
- Friendly animated background.
- Large Start button.
- English / 简体中文 language selector.
- Music control.
- Sound control.
- Continue button when saved progress exists.
- New Game option.

Narration:
English: "Welcome, hero! Tap the big green button to start!"

Chinese: "欢迎你，小英雄！点一下绿色的大按钮，我们开始吧！"

### S1 — Character Creator

Allow children to customise one child character.

Customisation:
- Multiple skin tones.
- Six hairstyles.
- Multiple hair colours.
- Four clothing styles.
- Six clothing colours.
- Optional accessories.
- Preset character names without typing.

Requirements:
- Large central character preview.
- Clearly visible selection buttons.
- Immediate preview updates.
- Animated blinking or waving.
- Green confirmation button.
- Save selected character configuration.

Use modular SVG layers instead of generating separate complete images for every possible combination.

### S2 — Wake Up

Scene:
- Child's bedroom.
- Morning sunlight.
- Animated alarm clock.
- Hero's hand reaching for the clock.
- Morning animation.

Provide Skip and narration replay controls.

### S3 — Mum Calls

Scene:
- Mum appears at the kitchen doorway.
- Walking animation.
- First-person hand movement.
- Kitchen background sounds.

Narration:
"Mum: Good morning, sweetie! Breakfast is ready. Come and eat with us!"

### S4 — Walk to Table

Scene:
- Family dining area.
- Mum and Dad at the breakfast table.
- Glowing target and animated arrow.
- Child taps the table to continue.

Provide replay narration and visual guidance.

### S5 — Choose and Eat

Implement the complete breakfast gameplay.

Food categories:

Carbohydrates:
- Rice.
- Noodles.
- Bread.

Protein:
- Chicken.
- Fish.
- Egg.
- Tofu.

Vegetables:
- Leafy greens.
- Cucumber.

Fruit:
- Watermelon.
- Banana.

Drinks:
- Water.
- Soda.

Sometimes foods:
- Sweet or fried extras.

Interactions:
1. Tap food.
2. Hero's hand picks up food.
3. Food appears on the plate.
4. Tap the plate to eat.
5. Play chewing animation.
6. Update Plate Meter.
7. Update energy and consecutive-bite tracking.
8. Continue until 8–10 bites or the child selects "I'm Full".

Drinks should be selectable separately and should not count as food bites.

### S6 — Parents' Gentle Reminders

Trigger after consecutive bites without vegetables or fruit.

Stage 1: Three consecutive bites.
- Mum gives a gentle reminder.
- Vegetable dish glows.

Stage 2: Six consecutive bites.
- Dad gives a gentle reminder.
- Vegetables become more visually noticeable.

Stage 3: Nine consecutive bites.
- Energy enters the low state.
- Hero looks sleepy.
- Hands move more slowly.

The child can recover through the game's positive food-choice mechanic.

No angry parents, frightening scenes or humiliating reactions.

### S7 — Low Energy and Recovery

Elements:
- Energy bar.
- Sleepy animation.
- Gentle sound effect.
- Highlighted vegetables and fruit.

Eating vegetables or fruit triggers the game's recovery animation.

Restore the energy meter and reset the consecutive-bite counter.

Important: Energy is a symbolic game mechanic. Do not teach children that eating one vegetable instantly changes their physical energy or treats a medical condition.

### S8 — Breakfast Results

Display:
- Child's actual plate.
- Malaysian Healthy Plate comparison.
- Food-group proportions.
- Star rating.
- Encouraging feedback.
- Spoken explanation.
- Next: School button.

Healthy Plate target:
- 1/4 carbohydrates.
- 1/4 protein.
- 1/2 vegetables and fruit.

Implement configurable scoring.

Provisional scoring interpretation:
- Three stars: all three food groups are represented and vegetables/fruit make up at least approximately 40% of food bites.
- Two stars: vegetables/fruit make up at least approximately 20% of food bites.
- One star: the meal needs more balance.

Keep these thresholds configurable in a dedicated data file. Clearly distinguish the game's scoring thresholds from the official Malaysian Healthy Plate proportions.

Breakfast rewards:
- Three stars: 30 stars.
- Two stars: 20 stars.
- One star: 10 stars.

### S9 — Classroom Quiz

Create a question bank containing the eight questions specified in the original project proposal.

Each session selects five random questions without repetition.

Every question includes:
- Question.
- Three answer choices.
- Picture illustrations.
- Correct answer.
- Hint.
- Explanation.
- English and Simplified Chinese versions.

Quiz questions:

1. Which drink is best when you are thirsty?
   - Water.
   - Soda.
   - Bubble tea.

2. How much of a healthy plate should be vegetables and fruit?
   - Half.
   - A small spoon.
   - None.

3. Which food is a sometimes food?
   - Candy.
   - Banana.
   - Cucumber.

4. Why do we eat breakfast?
   - To get energy for the day.
   - To feel sleepy.
   - It is not important.

5. How long should children move every day?
   - About 60 minutes.
   - Five minutes.
   - No need.

6. Which one is exercise?
   - Skipping rope.
   - Watching TV.
   - Playing on a phone.

7. If we eat too many sweet and oily foods, how may our body feel?
   - Tired and slow.
   - Super fast.
   - Taller overnight.

8. What helps keep our teeth healthy after meals?
   - Brushing.
   - Eating candy.
   - Skipping brushing.

Use child-friendly language and pictures.

### S10 — Wrong Answer and Hint

- Gently shake the selected answer.
- Show a soft visual indicator.
- Display a helpful hint.
- Allow a second attempt.
- Never use a harsh buzzer.

### S11 — Correct Answer and Explanation

Scoring:
- Correct first attempt: 10 stars.
- Correct after hint: 5 stars.
- Incorrect after two attempts: explain the answer and award 2 stars.

The child must always receive at least 2 stars per question.

Explain why the correct answer is right.

### S12 — PE Class: Skipping Rope

Build a genuine interactive rhythm mini-game.

Features:
- School playground.
- Animated rope.
- Hero's hands.
- Large JUMP button.
- Rope timing detection.
- Score display.
- Energy display.

The player taps JUMP when the rope reaches the ground.

Successful jumps:
- Increase score.
- Play a jump animation.
- Play sound effects.
- Restore the game's energy meter.

Missed jumps:
- Restart the rhythm.
- No point deduction.
- No punishment.

Award 5–20 stars based on successful jumps.

Educational message:
Children should be physically active for approximately 60 minutes every day.

### S13 — Reward Room

Implement a fully interactive decoration shop.

Initial catalogue:
- Four additional outfits.
- Three hats.
- Three room decorations.
- Two plants.
- Two pets.

Requirements:
- Star balance.
- Item catalogue.
- Item prices.
- Purchase confirmation or feedback.
- Insufficient-star message.
- Permanent ownership.
- Outfit selection.
- Drag-and-drop room decoration.
- Reposition owned items freely.
- Save room arrangement.
- Play Again button.

Keep item prices in a separate configuration file.

Completing all levels earns an additional 10 stars.

Stars must never be deducted as a punishment. They are deducted only for voluntary purchases.

## 6. Visual design and original assets

Generate all artwork and visual assets from scratch.

Use original SVG graphics and locally stored project assets.

Do not depend on the developer's teammate for artwork or recordings.

Visual direction:
- Cheerful children's cartoon style.
- Friendly rounded characters.
- Consistent character proportions.
- Bright, balanced colour palette.
- Clean outlines.
- Attractive illustrations.
- Soft shadows and gradients where appropriate.
- Expressive faces.
- Clear food illustrations.
- Attractive animated backgrounds.
- Consistent UI design.

Generate:
- Main hero.
- Mum and Dad.
- Teacher and coach.
- Classmates.
- Food illustrations.
- Bedroom.
- Kitchen.
- Dining table.
- Classroom.
- Playground.
- Reward Room.
- Shop items.
- UI icons.
- Buttons.
- Energy bar.
- Plate Meter.
- Stars and reward effects.

Do not create crude placeholder rectangles and leave them as the final artwork.

Organise SVGs into reusable components and separate files.

Keep illustrations editable and easy to update.

## 7. Audio and narration

Use three separate systems.

### Speech narration

Use browser SpeechSynthesis API.

English:
- Prefer an available English voice (en-US or en-GB).

Simplified Chinese:
- Prefer an available Mandarin Chinese voice (zh-CN).

Requirements:
- Detect available voices.
- Wait for the browser's voiceschanged event when necessary.
- Provide a voice selection fallback.
- Provide replay narration.
- Provide subtitles.
- Allow narration to be muted.
- Do not let narration overlap unintentionally.
- Cancel previous narration when changing scenes.
- Resume or replay narration when requested.

Never assume every device has the same voices.

If a suitable voice is unavailable, keep the full subtitle visible and allow the child to continue.

### Background music

Generate original, cheerful background music using Web Audio API.

Create different moods:
- Title screen.
- Character Creator.
- Morning.
- Breakfast.
- Classroom.
- PE.
- Reward Room.

### Sound effects

Generate original sound effects:
- Pop.
- Ding.
- Tap.
- Munch.
- Crunch.
- Footsteps.
- Alarm.
- Rope whoosh.
- Jump.
- Star reward.
- Celebration.
- Gentle incorrect-answer feedback.
- Purchase sound.

Use Howler.js for sound management/playback where appropriate and Web Audio API for procedural sound generation.

Audio must start or resume only after an appropriate user interaction to respect browser autoplay policies.

Provide volume controls.

## 8. Language architecture

Support exactly two initial languages:

1. English.
2. Simplified Chinese.

All user-facing text must be stored in translation files.

Suggested structure:

src/localization/en.js

src/localization/zh-CN.js

Do not hardcode interface text throughout scene files.

Language selection must update:
- Menus.
- Buttons.
- Instructions.
- Food labels.
- Quiz questions.
- Answer options.
- Hints.
- Explanations.
- Narration.
- Subtitles.
- Results.
- Reward shop.
- Settings.

Switching languages must not reset the child's game progress.

## 9. Responsive device support

This requirement is extremely important.

The game must work on:

- Mobile phones.
- Tablets.
- Desktop computers.
- Laptops.

Mobile and tablet must support both:
- Portrait.
- Landscape.

Do not lock the browser to landscape.

Use Phaser Scale.RESIZE or an equivalent responsive implementation with a central layout manager.

Adapt the scene composition according to the available viewport.

Portrait:
- Vertical layout.
- Stacked UI elements.
- Appropriate character positioning.
- Food and buttons remain accessible.
- Avoid unnecessary scrolling.

Landscape:
- Horizontal composition.
- Efficient use of screen space.
- Side-by-side game panels where appropriate.

Desktop:
- Centered game presentation.
- Appropriate maximum game dimensions.
- Comfortable readable text.
- Mouse support.

Requirements:
- Touch and mouse support.
- No horizontal overflow.
- No clipped controls.
- No distorted character proportions.
- No overlapping buttons.
- Large touch targets, preferably at least 64 × 64 CSS pixels where practical.
- Safe spacing around device notches and screen edges.
- Orientation changes must trigger layout recalculation without resetting gameplay.

Test these representative viewports:

| Device | Viewport |
|---|---|
| Mobile portrait | 390 × 844 |
| Mobile landscape | 844 × 390 |
| Tablet portrait | 768 × 1024 |
| Tablet landscape | 1024 × 768 |
| Desktop | 1366 × 768 |
| Large desktop | 1920 × 1080 |

## 10. Educational and child-safety requirements

The game must remain positive, accurate and emotionally safe.

Never:
- Shame children about body size.
- Show the hero becoming fat.
- Use humiliating language.
- Punish incorrect answers.
- Remove stars for mistakes.
- Create frightening or aggressive parent characters.
- Use advertisements.
- Collect personal information.

Always:
- Praise effort.
- Give helpful hints.
- Encourage balanced eating.
- Explain the importance of water.
- Encourage physical activity.
- Use simple language.
- Include visual explanations.
- Use short sentences.
- Narrate important instructions.

The word "fat" must not be used to describe a child's body.

Explain obesity awareness respectfully without presenting body size as a measure of personal worth.

The energy meter is a game metaphor, not a medical assessment.

## 11. Game data and persistence

Use localStorage only.

Implement a versioned save-data schema.

Save:
- Character configuration.
- Language.
- Audio settings.
- Current stars.
- Completed levels.
- Purchased items.
- Equipped outfit.
- Reward Room arrangement.
- Relevant game progress.

Requirements:
- Automatic saving after important actions.
- Save after level completion.
- Save after purchases.
- Save after character creation.
- Save after settings changes.
- Handle corrupted or missing save data safely.
- Do not crash when localStorage is unavailable.
- Provide a Reset Progress option.
- Ask for confirmation before resetting.

Progress is local to each browser/device. Do not claim that progress synchronises between different devices.

## 12. Performance and technical quality

Targets:
- Initial download under approximately 5 MB.
- Total assets under approximately 30 MB.
- At least 30 FPS on a mid-range tablet.
- Efficient SVG usage.
- Reuse animation frames.
- Lazy-load assets by level where practical.
- Avoid unnecessary dependencies.
- Avoid large background files.
- Optimise code and assets for production.
- No runtime errors.
- No broken buttons.
- No missing assets.
- No unhandled audio errors.

Use descriptive filenames and organised folders.

## 13. Suggested project structure

Adapt this structure where technically necessary, but keep responsibilities separated.

suku-suku-hero/
- AGENTS.md
- README.md
- index.html
- package.json
- vite.config.js
- public/
  - assets/
    - images/
      - backgrounds/
      - characters/
      - food/
      - ui/
      - rewards/
    - audio/
      - music/
      - sfx/
    - fonts/
- src/
  - main.js
  - config/
  - scenes/
  - characters/
  - systems/
  - components/
  - data/
  - managers/
  - localization/
  - utils/
  - styles/
- tests/

Separate game logic from visual presentation.

Do not put the entire application into one enormous JavaScript file.

## 14. Development workflow

Work incrementally.

Do not generate the entire game in one operation.

For every development phase:

1. Read AGENTS.md.
2. Inspect relevant existing code.
3. Plan the changes.
4. Implement the requested functionality.
5. Run relevant tests.
6. Run the production build where appropriate.
7. Fix all errors.
8. Check that previous functionality still works.
9. Summarise completed work.
10. Identify known limitations.
11. Wait for the next development phase instruction.

Do not arbitrarily change approved requirements.

Do not remove working features to simplify later development.

Do not silently replace a requested feature with a visual placeholder.

If a technical limitation prevents exact implementation, explain the limitation and provide the closest functional alternative before making a major design change.

Do not claim that real mobile, tablet or desktop hardware has been tested unless the hardware was actually tested.

Distinguish browser viewport testing from physical-device testing.

## 15. Source control and deployment

Develop locally first.

Create or configure a remote repository only when the project owner authorizes it. Review files, history, and publication rights before making project material public.

If Git is available, local commits may be used for safe development checkpoints. This is optional and must not block development.

Prepare the application for eventual deployment to GitHub Pages or Netlify.

## 16. Report separation

The current task is exclusively the interactive multimedia prototype.

Do not:
- Write the Technical Specification & Design Report.
- Draft the assignment report.
- Create a Gantt chart.
- Create a project management portfolio.
- Write individual final project materials.

A technical README and development documentation are allowed.

The report will be prepared separately after the interactive prototype is complete.

## 17. Definition of completion

The prototype is considered complete only when:

- All 14 storyboard scenes are implemented.
- All three levels are playable.
- Character customisation works.
- Breakfast mechanics work.
- Quiz scoring works.
- Skipping mini-game works.
- Reward purchases work.
- Room decoration works.
- English and Simplified Chinese work.
- Narration and subtitles work.
- Background music and sound effects work.
- Progress saves correctly.
- Portrait and landscape layouts work.
- Mobile, tablet and desktop layouts are tested.
- No critical functional bugs remain.
- A successful production build is generated.
- The application is ready for actual user testing.

**Final instruction:** Prioritise correctness, maintainability, child-friendly design and complete functionality over rushing to produce a large amount of code.
