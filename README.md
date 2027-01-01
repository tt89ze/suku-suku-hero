# 🥗 Suku-Suku Hero · 健康小英雄

A bilingual (English / 简体中文) browser game that teaches children aged 7–9 healthy eating, drinking water and daily movement. Built for **CSS3313 Multimedia Technology**, campaign *Healthy Kids, Happy Lives*.

## ▶️ Play now

### **https://suku-suku-hero.vercel.app**

No sign-up and no install. Works in a desktop, tablet or phone browser. Microsoft Edge gives the most natural narration voices.

打开上面的链接就能玩，不用注册。右上角的齿轮可以切换中文、声音和音量。

## 🗺️ The adventure

Design your hero, wake up, have breakfast with Mum and Dad, then follow the road map. Someone invites you before every level, and each finished level unlocks the next.

| Level | Where | What you do | What it teaches |
| :-: | --- | --- | --- |
| 1 | 🍳 Family breakfast | Pick food and drinks, fill your plate | Malaysian Healthy Plate (*Suku-Suku Separuh*) |
| 2 | ✏️ Classroom quiz | Five picture questions with hints | Healthy habits |
| 3 | 🪢 PE class | First-person skipping, football or basketball | About 60 minutes of activity a day |
| 4 | 🛒 Supermarket helper | Sort food: every day or sometimes | Everyday and "sometimes" foods |
| 5 | 🍽️ Build a plate | Put dinner into the right parts of the plate | ¼ grains · ¼ protein · ½ vegetables and fruit |
| 6 | 🧠 Habit match | Find the matching pairs | Brushing, water, sleep, hand washing and more |

Stars you earn can be spent in the **Reward Room** on outfits, hats, decorations, toys, plants and pets. Tap your hero there to make them dance, and fill the trophy shelf by finishing levels.

**Choices matter.** Too many "sometimes" foods, or far more grains and meat than a plate needs, make the hero in the mirror rounder and tired, and breakfast has to be eaten again before school. Good jumps in PE class slim the hero down again (five jumps per step, a game rule rather than a medical formula).

## 🎮 Controls

| Action | Mouse / touch | Keyboard |
| --- | --- | --- |
| Choose and press buttons | Click or tap | `Tab`, `Enter` |
| Skip rope | Tap **JUMP** when the ring turns green | `Space` |
| Look around while skipping | Move the mouse or drag a finger | — |
| Football and basketball | Drag the ball and let go | Arrow keys, `Space` |

## 🛠️ Run it on your computer

Needs [Node.js](https://nodejs.org) 22.

```sh
git clone https://github.com/tt89ze/suku-suku-hero.git
cd suku-suku-hero
npm ci
npm run dev
```

Then open the address Vite prints (usually `http://localhost:5173`).

| Command | Purpose |
| --- | --- |
| `npm run test` | Automated tests |
| `npm run build` | Production build in `dist/` |

## 🧩 Built with

JavaScript · [Phaser 3](https://phaser.io) · Vite · HTML/CSS · original SVG artwork · music and effects generated with Web Audio and Howler · narration by the browser's speech synthesis.

```text
src/
  scenes/        screens and mini-games
  systems/       game rules, saving, audio, narration
  data/          food, questions, prices, rules
  localization/  English and Simplified Chinese
  art/           SVG illustrations
  styles/        layout and visual depth
backend/         optional anonymous backup server
```

## 🌐 Deployment and optional backend

The site is hosted on **Vercel**. The game is fully playable without a server. An optional Node backend in Docker, reached through an **ngrok** tunnel, keeps an anonymous backup of progress and quiz scores for class statistics.

1. Copy `.env.example` to `.env`; set `ALLOWED_ORIGINS` (the Vercel address) and a long random `TEACHER_KEY`.
2. `docker compose up -d --build`
3. `ngrok http 8787` (a static ngrok domain, passed with `--url`, keeps the address from changing)
4. Set `VITE_API_URL` in Vercel to the ngrok address and deploy. Redeploy whenever that address changes.
5. Class statistics: `GET <ngrok address>/api/stats` with `Authorization: Bearer <TEACHER_KEY>`.

The computer running Docker and ngrok must stay on. Never commit `.env`.

## 🔒 Privacy and safety

No accounts, names, adverts or purchases. Progress is saved in the browser. The optional backup stores a random ID, game state and quiz scores; ngrok, as the relay, handles visitors' IP addresses. Game energy and portions are game scores, not medical or nutrition measurements.

## 📌 Status

A playable prototype. Automated tests and browser-size checks are in place; testing on real phones and tablets, audio quality review and child usability testing are still to do.

## 📚 More

- [Technical notes](docs/TECHNICAL.md): architecture, scenes, scoring, food and question catalogues, saving
- [Project instructions](AGENTS.md): original requirements
