# Думичко — kids translator (BG → EN)

An Android app for kids to learn English words: translate, word exam, flashcards, picture quiz and rewards.

```
kids-translation-app/
├── frontend/   Angular 22 + Capacitor 8 (Android app)
└── backend/    NestJS 12 + MongoDB (accounts, scores, translations)
```

## Requirements

- Node.js 22+ and **npm 11** (`npm install -g npm@11`). npm 10 crashes while installing the backend's packages.
- Android Studio (for building and running the Android app)
- A MongoDB database, e.g. a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster
- A Google Cloud Translation API key

## 1. Backend

```bash
cd backend
npm install
cp .env.example .env      # then fill in MONGODB_URI, JWT_SECRET, GOOGLE_TRANSLATE_API_KEY
npm run start:dev         # http://localhost:3000/api
```

Check it runs: open http://localhost:3000/api/health — it should answer `{"status":"ok"}`.

### API

All routes are under `/api`. Routes marked 🔒 need `Authorization: Bearer <token>`; 👑 also needs the `admin` role.

### Users and roles

Every user has a `role`: `user` (default) or `admin`. New roles go in `ROLES` in `backend/src/users/user.schema.ts`, and routes are limited with `@Roles('admin')` + `RolesGuard`.

On start, the backend creates an admin account from `ADMIN_USERNAME` / `ADMIN_PASSWORD` in `.env` if that user doesn't exist yet (`admin` / `admin` for development). **Change the password before going live.**

| Method | Route | What it does |
|---|---|---|
| POST | `/auth/register` | `{ username, displayName, password }` → `{ token, user }` |
| POST | `/auth/login` | `{ username, password }` → `{ token, user }` |
| GET 🔒 | `/auth/me` | Current user |
| POST 🔒 | `/translate` | `{ text, from: "bg", to: "en" }` → translation (Google, cached in MongoDB) |
| POST 🔒 | `/scores` | Save a game: `{ game, topic, words: [{ bg, en, answer, correct }], durationSeconds?, examId? }` |
| GET 🔒 | `/scores/me` | Last 20 games |
| GET 🔒 | `/scores/me/progress` | Stars, streak, learned words, daily goal, this week |
| GET / POST 🔒 | `/words/me` | Saved words ("Добави в моите думи") |
| DELETE 🔒 | `/words/me/:id` | Remove a saved word |
| GET 🔒 | `/settings/exam` | Exam time limit `{ timeLimitMinutes }` (0 = no limit, default 5) |
| PUT 🔒👑 | `/settings/exam` | Change the exam time limit (admin only; also on the Награди screen) |
| GET 🔒👑 | `/admin/users` | All users (admin only) |

## 2. Frontend in the browser

```bash
cd frontend
npm install
npm start                 # http://localhost:4200, uses the backend on localhost:3000
```

## 3. Android app

Run the backend first, then:

```bash
cd frontend
npm run android:dev       # builds for the emulator (API at http://10.0.2.2:3000) and opens Android Studio
```

In Android Studio, pick an emulator and press **Run**.
On a real phone, change the address in `src/environments/environment.android-dev.ts` to your PC's Wi-Fi IP.

For a release build, put your deployed backend's **HTTPS** address in `src/environments/environment.prod.ts`, then:

```bash
npm run android
```

## Tests

```bash
cd backend && npm test
cd frontend && npm test
```

## Where things are

- Languages (currently Bulgarian ⇄ English): `frontend/src/app/core/languages.ts` and `backend/src/languages.ts` — add a new language code to both
- Word lists (topics, pictures, pronunciations): `frontend/src/app/core/words.ts`
- Screens: `frontend/src/app/pages/*` — follow the "Kids Translator App" design in Claude Design
- Colours and fonts: `frontend/src/styles.scss`
- Stars, streak and daily goal rules: `backend/src/scores/progress.ts`
