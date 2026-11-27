# Forge — complete project documentation

> One document, everything: what Forge is, how it is built, what every feature
> does, how the backend works, how it is deployed, and what to run locally.
> Exportable as a single file from `/docs` (or `GET /api/project-doc?download=1`).

- **Product**: Forge — an AI-native research workspace ("Epistemic Compiler")
- **Repo**: `GameMaster-Tech/Forgev1`
- **Production**: https://forgereactive.vercel.app
- **Stack**: Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Firebase · Groq · Exa · TipTap/Yjs · Vercel

---

## 1. What Forge is

Forge is a workspace where documents, calendar, tasks, goals, and research live
in one graph, and where an AI (_Aria_) can act on all of it — by voice or chat.

The product thesis is that most knowledge work fails not from lack of text but
from **contradiction and decay**: documents disagree with each other, facts go
stale, plans drift from capacity. Forge's differentiating surfaces all attack
that problem:

| Surface | One-line domain |
| --- | --- |
| **Sync** | Cross-document constraint compiler — finds incompatible assertions and proposes patches |
| **Pulse** | Truth-decay / reality-diff — detects content that has gone stale and drafts refactors |
| **Lattice** | Recursive task decomposition — turns a goal into atomic, verifiable subtasks |
| **Tempo** | AI-native scheduler — priority, conflicts, focus blocks, goal blocks |
| **Echo** | Proactive tension detection — speaks up first when something doesn't add up |
| **Recall** | Grounded memory — snippets, corrections, pins, and refusal-instead-of-hallucination |
| **Neural Graph** | Typed project graph (documents, assertions, events, tasks) with contradiction scans |
| **Reactive** | Living Sections — derived content that re-synthesises when its sources change |
| **Counterforge** | Skeptic engine — builds the strongest counter-case against a draft |
| **Veritas** | Claim verification + claim graph + benchmark harness |
| **Aria** | Voice command compiler — natural language to typed, executable action plans |

---

## 2. Tech stack

### Runtime and framework

| Area | Choice | Notes |
| --- | --- | --- |
| Framework | **Next.js 16.2.1** (App Router, Turbopack builds) | Server components by default; route groups `(marketing)`, `(app)`, `(auth)` |
| UI runtime | **React 19.2** | Client components marked `"use client"` |
| Language | **TypeScript 5** (strict) | Build runs typecheck; no `any` escape hatches by default |
| Styling | **Tailwind CSS 4** (CSS-first, `@theme` tokens) + `src/app/globals.css` design system | No `tailwind.config.ts`; tokens live in CSS |
| Motion | **framer-motion 12** | Used sparingly; CSS keyframes for ambient motion |
| Icons | **lucide-react** | |
| State | **zustand 5** (+ `persist` for appearance prefs) | `src/store/*` |
| Validation | **zod 3** | API input validation |
| Toasts | **sonner** | |

### Data and services

| Service | Role | Where |
| --- | --- | --- |
| **Firebase Auth** | Email/password + Google sign-in, ID tokens, session cookie | `src/lib/firebase/*`, `src/app/api/auth/session` |
| **Firebase Admin SDK** | Server-side token verification, privileged Firestore writes | `src/lib/firebase/admin.ts` |
| **Cloud Firestore** | Primary database (user-scoped + project-scoped collections) | `src/lib/firestore/*`, `firestore.rules` |
| **Groq** | LLM provider for chat, writing assist, claim extraction, contradiction detection | `src/lib/ai/*` |
| **Exa** | Research search + synthesised answers | `src/lib/ai/tools/research.ts`, `/api/research` |
| **Crossref / OpenAlex / arXiv / PubMed** | Citation metadata + DOI verification | `src/lib/veritas/retrieval/*` |
| **Google Calendar API** | Two-way calendar sync, push channels, OAuth | `src/lib/server/google-api.ts` |
| **Notion API** | One-way/page-level import and sync | `src/lib/notion/*`, `/api/integrations/notion/*` |
| **Sentry** | Error + performance telemetry | `@sentry/nextjs`, `src/lib/observability` |

### Editor, content and collaboration

| Area | Choice |
| --- | --- |
| Editor | **TipTap 3** (StarterKit + Highlight, Link, Placeholder, TextAlign, Typography, Underline, Collaboration) |
| Collaboration | **Yjs** CRDT + `y-protocols`, Firestore-backed provider (`src/lib/collab/*`) |
| Documents | Markdown/HTML/bibliography conversion (`src/lib/io/*`), Google Docs + Notion import |
| Math | **KaTeX** |
| Markdown rendering | **marked** |
| Long lists | **react-window** |
| Dates | **date-fns 4** |

### Tooling

- **Vitest 4** for unit tests (`tests/`, `src/lib/veritas/__tests__`)
- **Playwright** for E2E (`e2e/*.spec.ts`, axe-core accessibility checks)
- **ESLint 9** + `eslint-config-next`
- **@next/bundle-analyzer** (`npm run analyze`)

---

## 3. Repository map

```
src/
  app/
    (marketing)/page.tsx        Landing page (Hero, Features, HowItWorks, WhoItsFor, CTA, Footer)
    (auth)/                     Login, signup, forgot password + shared auth layout
    (app)/                      The authenticated workspace
      activity/                 Global activity feed
      calendar/                 Calendar, tempo planner, habits, goals, integrations, invariants
      invites/[inviteId]/       Accept a share invite
      preview/                  Public-ish preview surface
      project/[projectId]/      Project home, doc editor, graph, planner
      projects/                 Project index
      research/                 Research chat
      settings/                 Appearance, account, preferences
      teams/                    Teams + team detail
    share/[token]/              Public read-only share links
    privacy/                    Privacy policy
    api/                        All route handlers (see §7)
  components/                   Feature UI (app, calendar, editor, landing, chat, landing, …)
  context/AuthContext.tsx       Firebase auth state + known-accounts memory
  hooks/                        30+ data hooks (workspace, chat, tempo, echo, graph, …)
  lib/                          Domain logic + server helpers (see §5–§7)
  store/                        zustand stores
docs/                           Deep design docs (schema, tempo, veritas, competitive analysis…)
e2e/                            Playwright suites
tests/                          Vitest unit suites
veritas/                        Python training code + checkpoints
kaggle/                         Dataset notebooks
PROJECT.md                      ← this document
FORGE.md / Forge_Spec.txt       Long-form product spec
firestore.rules                 Security rules (authoritative)
firestore.indexes.json          Composite indexes (authoritative)
vercel.json                     Functions, crons, headers
next.config.ts                  Security headers, CSP, tracing
```

---

## 4. Feature catalogue — what each one actually does

### 4.1 Aria (voice + chat agent)

- **Voice**: `src/lib/voice/*` compiles one utterance plus workspace context into a **typed action plan** (`navigation`, `create`, `edit`, `delete`, UI ops). Actions cover every surface: projects, research, calendar, tempo, goals, habits, settings.
- **Execution**: `execute.ts` runs the plan deterministically on the client (`choreograph.ts` animates the cursor; `handoff.ts` hands focus back), so the AI never silently mutates data it cannot see.
- **Chat**: `src/lib/ai/agent.ts` is a multi-turn tool-calling loop against Groq with a bounded `maxTurns`. Tools: `src/lib/ai/tools/{calendar,docs,projects,research,past-you}.ts`, registered in `registry.ts`.
- **Guardrails**: `src/lib/server/llm-guard.ts` enforces a per-user daily AI cap (`FORGE_USER_DAILY_AI_CAP`, default 200) and an optional monthly USD kill-switch (`FORGE_LLM_MONTHLY_BUDGET_USD`).
- **API**: `POST /api/voice/aria`, `POST /api/voice/warm`, `POST /api/research/chat`, `/api/research/chat/stream` (SSE), `/api/tempo/agent`.

### 4.2 Sync — cross-document constraint compiler

- Models each load-bearing statement as an **Assertion** (`users/{uid}/projects/{pid}/assertions`) and links them with **ConstraintEdge**s (`…/constraints`) such as *Budget vs Hiring*.
- `DependencyGraph` + `proposePatch` + `applyPatch` + `checkStability` (`src/lib/sync/*`) compute a minimal **logical patch** that resolves a contradiction.
- Applied patches are recorded in `…/sync/undoLog` (last 10) and surfaced at `/sync`, `/sync/conflicts/[constraintId]`, `/sync/patch/[assertionId]`.
- Hooks: `useSyncWorkspace`; persistence in `src/lib/firestore/sync.ts`.

### 4.3 Pulse — truth decay and reality diff

- Every content block gets a **decay profile** and cadence; a **reality oracle** (mock market data, or your own sources) is diffed against it.
- `runSync`, `trustAt`, `mockMarketOracle` (`src/lib/pulse/*`) produce **RealityDiff**s and **RefactorProposal**s.
- Accepting a refactor rewrites the block; rejecting one creates a 7-day cooldown per block.
- Surfaces: `/pulse`, `/pulse/diffs`, `/pulse/diffs/[assertionId]`, `/pulse/refactors`, `/pulse/refactors/[blockId]`; API `/api/pulse/freshness-scan`, `/api/pulse/refactor/{draft,accept,reject}`.

### 4.4 Lattice — recursive decomposition

- `parseIntent` → `decomposeTask` → `resolveTree` (`src/lib/lattice/*`) turn a natural-language goal into a **TaskTree** of **AtomicSubtask**s, each bound to a completion condition (assertion exists / has value / is fresh / document mentions X / section exists / composite AND-OR).
- `createWatcher` re-evaluates conditions so a task completes itself when its evidence appears.
- Stored at `…/plan/trees/{rootId}` and `…/plan/subtasks/{taskId}`; UI at `/project/[projectId]/planner`.

### 4.5 Tempo — AI-native scheduler

- Priority engine, conflict detection, focus-block packer, goal-block spacer, recurring routines (`src/lib/scheduler/*`, heavily unit-tested in `tests/scheduler`).
- `plan()` is a pure function: given events, tasks, goals, habits, and capacity it returns placements. The **goal-block packer** distributes a weekly goal deficit across days proportionally, matching energy windows.
- Habit math (`habit-log.ts`): daily and weekly (BYDAY) streaks with a one-free-skip grace token per 7-day streak.
- UI: `/calendar/tempo`, `/calendar/goals`, `/calendar/habits`; agent endpoint `/api/tempo/agent`; explanations at `/api/tempo/explain`.

### 4.6 Echo — proactive tension detection

- One admin-SDK pass gathers the top projects, recent documents, ±7 days of calendar events, open tasks, and goals (`src/lib/echo/gather.ts`).
- The model classifies **notices** (`doc_contradiction`, `doc_freshness`, `goal_drift`, `calendar_misalignment`, `capacity_overload`, `missing_followthrough`) with severity and structured actions.
- `signalHash` (djb2 over kind + sorted source ids + normalised title) is the Firestore document id, so re-scans **dedupe at the path level**.
- `POST /api/echo/scan` (60s max); client `useEchoScan`, `useEchoNotices`, `src/store/echo.ts`.

### 4.7 Recall — grounded memory

- Three primitives only: **Snippet** (1–3 sentences), **Correction** (supersedes link), **Pin** (user-anchored truth).
- `recall()` merges `recent` (raw turns), `pinned`, and `recalled` (BM25 + cosine hybrid: `0.45·bm25 + 0.30·cosine + 0.15·freshness + 0.10·use_boost`).
- `refusalFor()` produces a prompt signal that steers the model to **ask or abstain instead of hallucinating** when retrieval cannot ground a factual question.
- Collections: `/recallSnippets/{id}`, `/recallCorrections/{id}`.

### 4.8 Reactive workspace — Living Sections, Ripples, Calm Review

- `LivingSection`: a block whose body is **derived** from sources by a plain-language rule; it re-synthesises when a source hash changes (`src/lib/reactive/*`).
- States: `empty · computing · stable · drifting · frozen · error`; any section can be **frozen**, so reactivity never costs control. The AI owns only the derived body, never hand-written prose.
- `Reactive recompute` API: `POST /api/reactive/recompute`; hooks `useReactiveReview`, `useSemanticReactivity`, `useImpactSimulator`.

### 4.9 Neural Graph — typed project graph

- Adapters normalise documents, assertions, calendar events, scheduler output, pulse blocks, and TipTap trees into one typed graph (`src/lib/forge-graph/adapters/*`).
- `builder.ts` → graph; `compiler.ts` + `invariant-dsl.ts` + `invariants.ts` → invariant checking; `tempo.ts` → TEMPO run artefacts.
- Surfaces: `/project/[projectId]/graph`, `/calendar/compiler/invariants`; APIs `/api/forge-graph/{contradiction-scan,project-contradictions,semantic-check,embed}`, `/api/forge-graph/tempo/{apply,runs,sign}`.

### 4.10 Counterforge — skeptic engine

- Builds the strongest **counter-case** for each load-bearing claim using the project's own corpus (`src/lib/counterforge/*`), with strength ratings and a readiness score.
- Design notes: `docs/COUNTERFORGE.md`.

### 4.11 Veritas — verification + research training

- **Retrieval**: Crossref, OpenAlex, arXiv, PubMed clients with DOI verification (`src/lib/veritas/retrieval`).
- **Memory**: claim graph, episode log, async claim extraction, contradiction detection, hybrid BM25 + embedding retrieval.
- **Bench**: ForgeBench-Reason auto-grader with suites for abstention, citation, contradiction detection, conversation, memory recall, and reasoning chains.
- `POST /api/verify-citation`; Python training lives in `veritas/` (docs: `docs/VERITAS_TRAINING_PLAN_V2.md`, `docs/PHASE3_CHECKPOINTS.md`).

### 4.12 Calendar, habits, goals

- `users/{uid}/calendar/*` holds events, tasks, habits (+ completions), goals, focus blocks, goal blocks, and the active routine.
- Google Calendar two-way sync with per-event mapping snapshots and conflict resolution (`/api/integrations/google/sync`).
- Realtime: SSE stream at `/api/realtime/calendar` with reconnect, visibility pause, and presence count (`useCalendarStream`).

### 4.13 Documents and collaboration

- Rich editor with collaborative CRDT updates persisted in Firestore (`…/yjs/{guid}/updates`, compacted snapshot at `…/_snapshot/current`).
- Presence, cursors, comments (`src/lib/firestore/comments.ts`), versions (`src/lib/versions/*`), activity feed (`src/lib/activity`), notifications (`src/lib/notifications`).
- Export/import: Markdown, HTML, JSON, bibliography, Google Docs, Notion (`src/lib/io/*`); manifests stored under `…/io/{exports,imports}`; APIs `/api/projects/[pid]/{export,import}`.

### 4.14 Sharing, teams, invites

- Five-role permission model with expiring public links, plus team-scoped surfaces.
- `POST /api/share/mint`, `/share/[token]` public reader, `/invites/[inviteId]`, `/teams`, `/teams/[teamId]`.

### 4.15 Search, palette, presence

- Command palette (`useCommandPalette`, `useGlobalCommands`), global doc search (`useGlobalDocSearch`), presence layer with multi-tab cursor sessions (`src/components/presence`, `usePresenceController`), onboarding tour.

---

## 5. Backend design

### 5.1 Authentication

| Layer | Detail |
| --- | --- |
| Client | Firebase Auth (`src/lib/firebase/config.ts`), email/password and Google popup with redirect fallback |
| User doc | `users/{uid}` upsert on sign-in, **best-effort** — a failed write never fails the sign-in |
| Server verification | `verifyRequest` (`src/lib/server/auth.ts`): Bearer ID token **or** session cookie, verified with the Admin SDK |
| Admin fallback | `FORGE_AUTH_FALLBACK=true` allows a local JWT payload decode (iss/aud/exp checked) when signature verification is unavailable; defaults to off in production |
| Session cookie | `POST /api/auth/session` exchanges an ID token for an httpOnly cookie |
| Cron auth | `verifyCronSecret` — constant-time comparison of `x-cron-secret` against `CRON_SECRET` |
| Extras | `GET /api/realtime/calendar` requires the same verification; webhook tokens verified separately |

Every AI/metered route additionally runs `enforceRateLimit` (`src/lib/server/rate-limit.ts`) keyed per user/IP, with an `EXPENSIVE` preset (20 rpm) for metered upstreams.

### 5.2 Data model (Firestore)

Three scopes: user (`users/{uid}/…`), project (`users/{uid}/projects/{pid}/…`), public (`publicLinks/{token}`, `templates/{key}`).

Highlights:

```
users/{uid}                                         profile, plan, prefs
users/{uid}/projects/{pid}                          project metadata
users/{uid}/projects/{pid}/documents/{docId}        documents (HTML + TipTap JSON)
users/{uid}/projects/{pid}/assertions/{id}          Sync: typed assertions
users/{uid}/projects/{pid}/constraints/{id}         Sync: constraint edges
users/{uid}/projects/{pid}/blocks/{id}              Pulse: content blocks
users/{uid}/projects/{pid}/plan/{trees,subtasks}    Lattice
users/{uid}/projects/{pid}/yjs/{guid}/updates/{id}  Collab CRDT updates
users/{uid}/projects/{pid}/shares/{grantId}         Share grants
users/{uid}/calendar/{events,tasks,habits,goals,focusBlocks,goalBlocks,routines}
users/{uid}/integrations/google(+ /snapshot)        OAuth + sync state
users/{uid}/{notifications,activity,versions,realtime}/
publicLinks/{token}                                 expiring share links
templates/{key}                                     starter projects
recallSnippets/{id}, recallCorrections/{id}         Recall corpus
```

Full field-by-field shapes: `docs/DATA_SCHEMA.md`. Rules: `firestore.rules`. Indexes: `firestore.indexes.json`.

### 5.3 API surface (48 route handlers)

```
auth/session                      POST   exchange ID token → session cookie

ai/check-claims                   POST   claim extraction + verification
ai/write                          POST   writing assist

research                          POST   Exa search / answer (auth + rate-limited)
research/chat                     POST   multi-turn agent chat
research/chat/stream              POST   SSE streamed agent chat
research/chat/past-you            POST   "past you" recall over history

voice/aria                        POST   utterance → typed action plan
voice/warm                        POST   warm the voice session

tempo/agent                       POST   scheduling agent
tempo/explain                     POST   explain a placement

echo/scan                         POST   proactive tension scan (60s)

pulse/freshness-scan              POST   truth-decay scan
pulse/refactor/{draft,accept,reject}       refactor lifecycle

forge-graph/contradiction-scan    POST   graph-wide contradictions
forge-graph/project-contradictions POST  per-project contradictions
forge-graph/semantic-check        POST   embedding-based check
forge-graph/embed                 POST   embeddings
forge-graph/tempo/{apply,runs,sign}       TEMPO run artefacts

reactive/recompute                POST   re-synthesise Living Sections

integrations/google/{start,callback,status,disconnect,sync,watch,webhook}
integrations/notion/{start,callback,status,disconnect,sync}

calendar/habits/[habitId]/{complete,completions}
realtime/calendar                 GET    SSE per-user event bus

projects/[pid]/{export,import}    project IO
share/mint                        POST   mint a public link
verify-citation                   POST   DOI/citation verification
cron/{gcal-sync,gcal-renew-watch} GET    scheduled maintenance
```

### 5.4 Realtime

- `src/lib/server/realtime.ts` is a per-user SSE pub/sub bus with a Firestore fallback for cross-instance fan-out.
- Events: `sync.complete · sync.error · event.upsert · event.delete · task.upsert · task.delete · habit.completed · plan.replanned · presence`.
- Client: `useCalendarStream` (exponential backoff, visibility pause) and the presence layer.

### 5.5 Security posture

- **CSP** and hardening headers set in `next.config.ts` (no `unsafe-eval` in prod, HSTS in prod, `frame-ancestors 'none'`, tight `connect-src`).
- `vercel.json` adds `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` (microphone allowed for Aria).
- Firestore rules enforce ownership and share grants; server routes re-check with the Admin SDK and never trust client-supplied ids.
- OAuth refresh tokens encrypted with AES-256-GCM; signed, expiring OAuth `state` (`src/lib/server/crypto.ts`).
- Secrets never reach the client: only `NEXT_PUBLIC_*` values are exposed.

### 5.6 Observability

- Sentry via `@sentry/nextjs` (`NEXT_PUBLIC_SENTRY_DSN` / `SENTRY_DSN`, sample rate env).
- Structured `console.error` with redacted shapes in API routes; full traces stay server-side.

---

## 6. Environment variables

All of these are documented in `env.example`.

```
# Firebase client
NEXT_PUBLIC_FIREBASE_API_KEY
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN
NEXT_PUBLIC_FIREBASE_PROJECT_ID
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID
NEXT_PUBLIC_FIREBASE_APP_ID
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID

# Firebase admin (one of)
GOOGLE_APPLICATION_CREDENTIALS
FIREBASE_SERVICE_ACCOUNT_JSON

# Google OAuth / Calendar
GOOGLE_OAUTH_CLIENT_ID
GOOGLE_OAUTH_CLIENT_SECRET
GOOGLE_OAUTH_REDIRECT_URI
GOOGLE_WEBHOOK_URL

# Notion OAuth
NOTION_OAUTH_CLIENT_ID
NOTION_OAUTH_CLIENT_SECRET
NOTION_OAUTH_REDIRECT_URI

# Auth
FORGE_AUTH_FALLBACK

# AI
GROQ_API_KEY
GROQ_MODEL
EXA_API_KEY
FORGE_USER_DAILY_AI_CAP
FORGE_LLM_MONTHLY_BUDGET_USD

# Crypto
SERVER_ENCRYPTION_KEY
OAUTH_STATE_SECRET

# Cron
CRON_SECRET
GCAL_SYNC_CONCURRENCY

# Sentry
NEXT_PUBLIC_SENTRY_DSN
SENTRY_DSN
SENTRY_TRACES_SAMPLE_RATE
```

---

## 7. Local development

```bash
npm ci                  # install from the lockfile
cp env.example .env.local   # fill in values
npm run dev             # http://localhost:3000
```

Scripts:

| Script | Purpose |
| --- | --- |
| `npm run dev` | Next dev server |
| `npm run build` | Production build (runs typecheck) |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm test` | Vitest unit suites |
| `npm run test:coverage` | Coverage |
| `npm run test:e2e` | Playwright suites |
| `npm run analyze` | Bundle analysis |

Firebase emulators: set `NEXT_PUBLIC_USE_FIREBASE_EMULATORS=true` (Auth 9099, Firestore 8080); `firebase.json` defines the emulator ports.

---

## 8. Deployment

**Platform**: Vercel, project `forgev1` (Hobby plan), region `iad1`, production branch `main`.

`vercel.json` defines:

- `functions` — per-route `maxDuration` (largest: 300s for Google/Notion sync) and 1024 MB memory.
- `crons` — **daily only** (Hobby limit): `/api/cron/gcal-sync` at `0 4 * * *`, `/api/cron/gcal-renew-watch` at `0 3 * * *`. Both authenticate with `x-cron-secret`.
- `headers` — defence-in-depth security headers on every path.

Constraints worth knowing:

- Hobby caps functions at **300 s** and allows **only daily crons** and **2 cron jobs**.
- A failed Firestore/AI env var surfaces at request time, not build time; the build only needs the `NEXT_PUBLIC_FIREBASE_*` values for prerendering.
- Google sign-in requires the deployed domain in **Firebase → Authentication → Settings → Authorized domains**, and the Google provider enabled under **Sign-in method**. Email/password must be enabled there too.
- The `/docs` page and `/api/project-doc` read `PROJECT.md` at runtime via `outputFileTracingIncludes`.

Deploy: push to `main` (Vercel Git integration) or `POST` a git-source deployment for `forgev1`. Verify `readyState: READY`, then load `/` and `/auth/login`.

---

## 9. Design system

- **Aesthetic**: "Obsidian Ink" — sharp edges, hairline rules, ink-and-paper contrast, one warm voice accent.
- **Typography**: Urbanist (display, tight tracking) + DM Sans (body), self-hosted via `@fontsource-variable` (no Google Fonts runtime dependency).
- **Tokens** (`src/app/globals.css`): `--background`, `--foreground`, `--surface`, `--border`, `--muted`, `--violet` (brand), `--voice` (Aria amber), `--cyan`, `--warm`, `--green`, `--rose`; dark theme overrides live under `.dark`.
- **Theming**: `next-themes` with `attribute="class"`; appearance store adds text scale and reduced-motion preferences.
- **Accessibility**: visible focus, reduced-motion honoured (CSS + `MotionConfig`), contrast tuned per token in both themes, axe checks in E2E.

---

## 10. Testing

- **Unit** (`tests/scheduler/*`): conflict detection, priority, recurring events, routines, packer, plan, habit logs, sharing, Google diffing.
- **Veritas** (`src/lib/veritas/__tests__`): claim graph, retrieval ranking, benchmark grading.
- **E2E** (`e2e/*.spec.ts`): auth, create project, calendar nav, habits, lattice, pulse, sync, tempo, accessibility.

---

## 11. Known constraints and follow-ups

- Voice input depends on browser Web Speech / `getUserMedia`; Safari support differs.
- Google Calendar push channels need a public webhook URL (`GOOGLE_WEBHOOK_URL`) and renew every ≤ 7 days.
- Hobby plan limits crons to daily cadence; six-hourly sync needs Pro or an external scheduler hitting `/api/cron/gcal-sync` with the secret.
- Sentry is silent unless a DSN is configured.
- Exa and Groq must be provisioned; the app degrades to explicit "not configured" responses rather than crashing builds.

---

_Last updated: 2026-11-27._
