# Recall

Learn anything. Remember it when you need it.

Recall is a web app for people who learn on their own. You type a topic or paste a link. Recall finds sources, writes a short lesson or a day-by-day plan, checks what you remember, and brings every key point back as a question before you forget it.

## What it does

- **One box for everything:** a topic, an article link or a YouTube link becomes a single lesson or a study plan that fits your daily study time.
- **Short lessons with sources:** overview, key points, an example and common mistakes.
- **Brain dump:** you write what you remember, and Recall shows which key points you missed.
- **Reviews at the right time:** every key point becomes a question that comes back after 1, 3, 7, 15 and 30 days. A wrong answer starts again at 1 day.
- **A daily limit:** a session never asks for more than your daily study time. The rest waits for the next day.
- **Target dates:** a plan and its reviews can be finished before an interview or an exam.
- **Today page:** session, streak, memory of each topic and an activity calendar.
- **Emails, if you turn them on:** one reminder a day at most and a weekly report on Sunday.

The AI only writes and compares text. Grades, dates and the size of a plan are decided by code.

## Built with

| Part | Tools |
| --- | --- |
| Client | React 19, TypeScript, Vite, Tailwind CSS, shadcn/ui, TanStack Query, React Router |
| Server | Node.js 22, Express 5, TypeScript, MongoDB with Mongoose, zod, node-cron, nodemailer |
| AI | Google Gemini, with Groq as the backup |
| Search | Tavily, then Exa, then Wikipedia |
| Tests | Jest and supertest |

## Run it on your computer

You need Node.js 22.13 or a newer 22 version, a MongoDB database that supports transactions (MongoDB Atlas does, and its free plan is enough), and free API keys from [Google AI Studio](https://aistudio.google.com) and [Tavily](https://app.tavily.com).

Client and server are two separate projects, so each one needs its own terminal.

**1. Server**

```bash
cd server
npm install
cp .env.example .env
npm run dev
```

Fill in `.env` before `npm run dev`. The server runs on http://localhost:5000.

**2. Client**

```bash
cd client
npm install
cp .env.example .env
npm run dev
```

Open http://localhost:5173 and create an account.

### Settings in `server/.env`

| Variable | Needed | What it is |
| --- | --- | --- |
| `MONGODB_URI` | Yes | Connection string of the database |
| `CLIENT_URL` | Yes | Address of the client, the only one that may call the API |
| `JWT_SECRET` | Yes | At least 32 random characters |
| `GEMINI_API_KEY`, `TAVILY_API_KEY` | Yes | AI and search |
| `GROQ_API_KEY`, `EXA_API_KEY` | No | Backups when the first AI or search fails |
| `SMTP_HOST`, `SMTP_USER`, `SMTP_PASSWORD` | No | Email account that sends the reminders. Without them emails are off |
| `USE_MOCK_PROVIDERS` | No | `true` gives the same sample lesson for every topic, to work without the AI and the search |

The other variables have defaults; see `server/.env.example`.

### Sample data

This creates an account with four topics, reviews and a streak. It is only for a development database, because its password is in the code. Set `ALLOW_DEMO_SEED=true` in `server/.env`, then run this in `server/`:

```bash
npx tsx src/database/seed/seed-demo.ts
```

It uses the database in `.env` and replaces only its own account. The login is in `server/src/database/seed/demo-user.ts`.

## Commands

Run them inside `client/` or `server/`.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the project and reloads it after a change |
| `npm run typecheck` | Checks the types |
| `npm run lint` | ESLint |
| `npm run format:check` | Prettier |
| `npm test` | Unit and API tests (server only) |
| `npm run build` | Production build (client only) |

## How the code is organised

```text
client/src/
├── app/              routes and route guards
├── features/         one folder per feature: api, hooks, components, pages
├── components/       shared parts and layout
└── lib/, constants/

server/src/
├── modules/          one folder per feature: routes, controller, service, repository
├── core/             the rules: scheduling, grading, planning, session, memory, streak
├── infrastructure/   AI, search, link reading, emails, security
├── jobs/             the email job
├── common/           errors, middleware, constants
└── container.ts      the only place that connects the parts
```

- A request goes from the route to the controller, the service and the repository.
- `core/` has no database, network or AI, so its rules are tested without any of them.
- Every outside service sits behind an interface, for example `ILLMProvider` or `ISearchProvider`. When one fails, the next one is used.
- The answers of the AI and the search are checked with zod before they are used.
