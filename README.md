<p align="center">
  <img src="public/icons/icon-192.png" width="96" alt="Zlang logo" />
</p>

<h1 align="center">Zlang — Talk like a local.</h1>

<p align="center">
  Learn the slang people <b>actually</b> use in <b>English</b>, <b>French</b> and <b>Chinese</b> —<br/>
  through quick, game-like activities instead of flashcards.
</p>

<p align="center">
  <i>Parle comme un vrai. · 说得像本地人一样</i>
</p>

<p align="center">
  <img src="docs/screenshots/three-themes.png" alt="Zlang home screen in English, French and Chinese themes" width="100%" />
</p>

---

## ✨ What's inside (Phase 1 MVP)

| | |
| --- | --- |
| 🎨 **3 language worlds** | Each language has its own colours, fonts, card style, mascot and transitions. Switching plays a full-screen wipe. |
| 🦊🐦🥟 **Mascots** | **Sly** the fox (EN), **Pip** the Paris pigeon (FR), **Baobao** the steamed bun (ZH) — each with idle, cheer, oops, thinking and sleepy moods. |
| 📚 **181 slang terms** | 60+ per language across 8 topics, with examples, pinyin, region, register and equivalents in the other two languages. |
| 🎯 **8 exercise types** | Multiple choice, true/false, fill-in-the-blank (as a text message), reverse questions, matching pairs, word ordering, open answers, real-life scenes. |
| 🧠 **Spaced repetition** | A light SM-2 schedule: wrong answers come back sooner, the Review button serves what's due. |
| 🔥 **Gamification** | XP, combos, 6 levels per language, streaks with a weekly freeze, 14 badges, daily challenge (same for everyone), 60-second timed mode, weekly league. |
| ⚔️ **Social, no server** | Create a quiz or a battle and share a link — the quiz lives inside the link. |
| 🌉 **Same vibe, 3 languages** | Every card shows the equivalent slang in the other two languages. |
| 😬 **Cringe-o-meter** | How safe a word is: with your boss, with friends, or only with close friends. |
| 🌶️ **Spicy mode** | Rude and vulgar terms stay hidden until the learner opts in. |
| 📸 **Slang of the day** | A daily card you can save as an image for Instagram or WeChat. |
| ✨ **Optional AI** | Grading of open answers and "Explain more", through your own Cloudflare Worker. Everything still works without it. |
| 📱 **PWA** | Installable on phones, works offline, mobile-first, keyboard accessible, respects reduced motion. |

<p align="center">
  <img src="docs/screenshots/exercise.png" alt="Fill-in-the-blank exercise" height="420" />
  &nbsp;
  <img src="docs/screenshots/scene-desktop.png" alt="Real-life scene in French" height="420" />
</p>

---

## 🚀 Put it online with GitHub Pages (5 minutes)

1. **Create the repository** on GitHub — for example `zlang` — and leave it empty (no README).
2. **Upload the code.** In a terminal, inside this folder:
   ```bash
   git init
   git add .
   git commit -m "Zlang v0.1 — Phase 1 MVP"
   git branch -M main
   git remote add origin https://github.com/<your-username>/zlang.git
   git push -u origin main
   ```
   *(No terminal? On the empty repo page click **uploading an existing file** and drag in everything from this folder, including the hidden `.github` folder.)*
3. **Turn on Pages:** repo → **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. Wait about one minute for the **Actions** tab to show a green tick. Your app is live at
   `https://<your-username>.github.io/zlang/`

Every push to `main` re-checks the slang data, rebuilds and redeploys automatically.

---

## 💻 Run it on your computer

Needs [Node.js 20+](https://nodejs.org).

```bash
npm install
npm run dev            # http://localhost:5173
npm run build          # production build in /dist
npm run validate-data  # checks the slang JSON files
```

---

## ✨ Optional: turn on the AI helper

The AI features use the Claude API through a tiny [Cloudflare Worker](https://workers.cloudflare.com/) (free tier is enough), so your API key never appears in the website's code.

```bash
cd worker
npx wrangler login
npx wrangler secret put ANTHROPIC_API_KEY   # paste your key from console.anthropic.com
npx wrangler deploy                          # prints https://zlang-ai.<you>.workers.dev
```

Then in Zlang open **Profile → Settings → AI helper URL** and paste that address.
For safety, set `ALLOWED_ORIGIN` in `worker/wrangler.toml` to your GitHub Pages address before deploying.

---

## 🗂️ Project structure

```
src/
  data/          en.json · fr.json · zh.json (slang) · scenes.json · index.ts
  engine/        questions (generator) · srs (spaced repetition) · progress (XP, levels, streaks, badges) · select · rng · dates
  exercises/     ChoiceQ · MatchQ · OrderQ · OpenQ
  components/    Mascot · Logo · TermCard · Session (runs any set of questions) · Shell · ShareCard
  pages/         Onboarding · Home · Lesson · Practice · Challenges · Social · Profile
  services/      audio (speech + sound effects) · ai · share (quiz links)
  store.tsx      app state + storage layer (localStorage today, swappable for Supabase/Firebase)
  styles.css     all three themes as CSS variables under [data-lang]
worker/          optional AI proxy (Cloudflare Worker)
scripts/         validate-data.mjs
.github/         deploy workflow + "suggest a slang" issue form
```

### Adding slang

Add an object to `src/data/<lang>.json` following the existing entries (see [CONTRIBUTING.md](CONTRIBUTING.md)), run `npm run validate-data`, and push. New terms appear in lessons, reviews, challenges and quizzes automatically.

---

## 🛣️ Roadmap

- **Phase 2 (accounts + backend):** sign-in and cloud sync, real leaderboards, live 1v1 battles, group challenges, discussion threads, "Explain to others", sorting games, word association, chat simulator, slang mind map, label-the-scene, personal notebook.
- **Phase 3 (growth):** language buddies, shared mind maps, pronunciation scoring, slang timelines, cheat cards, French and Chinese interface, teacher/class mode.

## ⚠️ Content note

Slang moves fast. The starter dataset should be reviewed by native speakers before a public launch. Use the **Suggest a slang term** issue form to report fixes.

## 📄 License

MIT — see [LICENSE](LICENSE). Mascots, logo and content are original to Zlang.
