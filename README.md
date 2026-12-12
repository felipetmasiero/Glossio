<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/brand-assets/glossio-logo-darkbg-hd.png">
    <img src="docs/brand-assets/glossio-logo-color-hd.png" alt="Glossio" width="220">
  </picture>
</p>

# Glossio

Full-stack language-learning platform for serious self-directed learners, built as an installable web app with a local-first data model and a production backend.

[Português](README.pt-BR.md) · [Live app](https://www.glossio.pro)

## Overview

Most language apps are built around streaks and badges. Glossio is built around study: structured lessons, real reading and video content with instant translation, a personal vocabulary collection, and spaced-repetition review, all in one flow.

It currently teaches **English, French and Portuguese**, from A1 to C2 on the CEFR scale, with a Brazilian Portuguese interface.

The four pillars:

- **Learn**: guided courses by CEFR level, module by module, lesson by lesson, so the learner never has to guess what to study today.
- **Explore**: authentic videos and texts with click-to-translate vocabulary, without leaving the content.
- **Collect**: every new word, from a lesson or from a video, becomes a flashcard in a personal collection organized by topic and deck.
- **Review**: spaced repetition (SM-2 family) schedules each card shortly before it would be forgotten, with ratings of again, good and easy.

Around them: a placement test, adaptive recommendations, alphabet practice for other scripts, grammar reference, goals, statistics and achievements.

## Demo

| Structured lesson | Click-to-translate popup | Spaced-repetition review |
|---|---|---|
| <img src="public/screenshots/app-lesson.jpg" alt="Lesson screen" width="260"> | <img src="public/screenshots/app-word-popup.jpg" alt="Word popup with instant translation" width="260"> | <img src="public/screenshots/app-flashcard-review.jpg" alt="Flashcard review screen" width="260"> |

## Live Deployment

- Frontend: [www.glossio.pro](https://www.glossio.pro)
- Backend API health check: [glossio-backend.onrender.com/health](https://glossio-backend.onrender.com/health)

The app can be used without an account (progress stays in the browser). Creating a free account adds cloud sync across devices.

## Content at a Glance

All lesson content is authored as structured, versioned data in the repository and checked by validation scripts.

| | English | French | Portuguese | Total |
|---|---|---|---|---|
| Modules | 5 | 5 | 5 | 15 |
| Lessons | 60 | 60 | 60 | 180 |
| Content blocks | 705 | 700 | 700 | 2,105 |
| Vocabulary words | 931 | 966 | 964 | 2,861 |
| Dictionary entries | 1,043 | 959 | 930 | 2,932 |
| Generated exercises | 1,165 | 1,131 | 1,143 | 3,439 |

Figures come from `npm run content-report`.

## Tech Stack

### Frontend
- React 19 and Vite 8
- React Router 7
- Plain CSS with a shared design-token system (no CSS framework)
- State via React Context and reducers
- Installable PWA with a Workbox service worker (`vite-plugin-pwa`, `injectManifest`) and an offline page

### Backend
- Node.js and Express 4, layered as routes, controllers, services and middlewares
- Prisma ORM
- Structured logging with pino and a request ID on every request

### Database
- PostgreSQL, hosted on Neon
- Models: `User`, `UserProgress`, `Flashcard`, `VideoProgress`, `LessonProgress`, `StudyEvent`

### Authentication and Security
- JWT (HS256, algorithm pinned on both sign and verify) and bcrypt password hashing
- `helmet`, a CORS allow-list and a strict Content Security Policy
- Per-client rate limiting with `express-rate-limit`

### Quality
- Vitest and React Testing Library (more than 1,300 frontend tests) plus more than 150 backend tests with Supertest
- 14 Playwright end-to-end specs covering auth, lessons, review, search, sync, the placement test and PWA behavior
- ESLint for frontend and backend

### Deployment
- Frontend on Vercel, backend on Render, database on Neon
- External uptime monitoring against `/health`

## System Architecture

```mermaid
flowchart LR
    subgraph Browser["Browser (installable PWA)"]
        UI["React 19 SPA"]
        LS[("localStorage")]
        UI <--> LS
    end
    CDN["Vercel: static hosting and CDN"] --> UI
    LS -- "background sync: hydrate and flush" --> API
    API["Render: Express API<br/>JWT, rate limits, pino logs"] --> DB[("Neon: PostgreSQL<br/>via Prisma")]
```

The API is stateless: every request is authenticated only by an `Authorization: Bearer <jwt>` header, and the authenticated user ID only ever comes from the verified token, never from the request body or query.

Backend layers:

```
routes/       declare path, middleware and controller
controllers/  parse request and response, delegate everything else
services/     input validation, Prisma access, business rules
middlewares/  auth, rate limiting, request context, central error handler
utils/        validators, JWT, logger, metrics
```

Frontend layers:

```
pages/         one page per route
components/    UI grouped by domain (lessons, flashcards, explore, landing)
contexts/      app-wide providers (auth, flashcards, events, lesson progress)
hooks/         one hook per use case (useCloudSync, useStudySession, ...)
repositories/  read access to static content (courses, videos, dictionary)
utils/         pure logic (spaced repetition, statistics, search, recommendations)
data/          authored lesson content per language
```

More detail in [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

## Engineering Challenges

### Local-first data with background sync
Flashcards, lesson progress, study events and goals live first in `localStorage`, so every interaction is instant and the app works offline. A background hook hydrates from the server on login and flushes local changes every 8 seconds and on `pagehide`, using a marker so that an unsent local edit is never overwritten by older server data. If a resource still fails after retries, a single analytics event reports it.

### Rate limiting behind a proxy
Behind Cloudflare and Render, naive IP detection makes every visitor look like one client, which once turned "3 registrations per hour" into a site-wide limit. The fix was to trust exactly one proxy hop and key limits on the client address that Cloudflare reports, with IPv6 addresses collapsed to their /56 block. Later analysis showed that shared public IPs, such as classrooms and mobile carriers, make very low signup limits hurt real users, so the limit was raised with the reasoning documented in the code.

### Analytics that silently sent nothing
For weeks the GA4 tag loaded, the data layer filled up and requests returned 204, yet no hit was recorded. The root cause was that the app never defined `window.gtag`, the function the remote script needs to take over. The fix follows the official bootstrap, all commands now go through `window.gtag`, and the full diagnosis is in [`docs/ANALYTICS_INCIDENT.md`](docs/ANALYTICS_INCIDENT.md).

### Operating on free tiers
Render's free Postgres expires after 30 days, which took account creation down while the running container still looked healthy. The database moved to Neon and `render.yaml` now documents why. Free instances also sleep and need 30 to 50 seconds to wake, so login and signup wait up to 60 seconds, the auth screens wake the server as soon as they open, and the UI shows a waking-up notice instead of failing.

### Adaptive recommendations without new data
The dashboard recommends what to study next from a short, prioritized list, each item with an explicit reason such as a low accuracy rate on a lesson. Recommendations are computed from events the app already records, so nothing new is persisted, and each type is an independent generator that can be added without touching the others. See [`docs/ADAPTIVE_LEARNING.md`](docs/ADAPTIVE_LEARNING.md).

### Content as validated data
Lessons are modules of typed content blocks (dialogue, grammar, vocabulary, quiz, culture) rendered by a block-based renderer. `npm run validate-content` and `npm run content-report` check the content for structural problems and missing translations before it ships. See [`docs/CONTENT_AUTHORING.md`](docs/CONTENT_AUTHORING.md).

## Security and Validation

- Passwords hashed with bcrypt; login returns the same error for an unknown email and a wrong password, and uses a precomputed dummy hash so response time does not reveal whether an account exists
- JWT with a pinned algorithm; expiry configurable
- Per-client rate limits on login, registration and password change
- All input validated in the service layer; a single error handler guarantees that stack traces and database errors never reach the client
- Helmet, CORS allow-list, and a strict Content Security Policy configured in `vercel.json`
- Analytics send no personal data, and ad-related storage is denied by default

## Observability and Operations

- Structured JSON logs with request IDs
- `/health`, `/ready` (checks the database) and `/metrics` endpoints
- Core Web Vitals reported as analytics events
- Optional browser error tracking through Sentry, enabled by environment variable
- Runbooks in [`docs/PRODUCTION_CHECKLIST.md`](docs/PRODUCTION_CHECKLIST.md) and [`docs/BACKUP_RESTORE.md`](docs/BACKUP_RESTORE.md)

## Running Locally

Backend (needs a local Postgres; `backend/docker-compose.yml` starts one):

```bash
cd backend
cp .env.example .env
docker compose up -d
npm install
npx prisma migrate dev
npm run dev          # http://localhost:4000
```

Frontend:

```bash
cp .env.example .env # points to http://localhost:4000/api by default
npm install
npm run dev          # http://localhost:5173
```

Tests and lint:

```bash
npx vitest run                  # frontend
cd backend && npm test          # backend (needs the local Postgres)
npx playwright test             # end to end (builds and starts both servers)
npx eslint .
```

Deployment steps are in [`docs/DEPLOY.md`](docs/DEPLOY.md) and every environment variable is documented in [`docs/ENVIRONMENT_VARIABLES.md`](docs/ENVIRONMENT_VARIABLES.md).

## Project Documentation

- [`PRODUCT.md`](PRODUCT.md), [`VISION.md`](VISION.md) and [`DESIGN.md`](DESIGN.md): product, direction and visual system
- [`EXPLORE_ARCHITECTURE.md`](EXPLORE_ARCHITECTURE.md) and [`EXPLORE_EXPERIENCE.md`](EXPLORE_EXPERIENCE.md): the video and reading experience
- [`docs/LANDING_CONVERSION.md`](docs/LANDING_CONVERSION.md): how the landing page is structured and measured

## Future Improvements

- Refresh tokens and server-side token revocation
- A shared rate-limit store (Redis) for multi-instance deployments
- Audio for listening exercises and more languages
- Classroom features for teachers, such as class codes and a progress view
- Server-side rendering or prerendering of the landing page for search

## What I Learned

- Designing a local-first data model and keeping it consistent with a server
- Why rate limiting and client identification are hard behind proxies and shared IPs
- Diagnosing a failure that produces no error, from symptoms to root cause, and writing it down
- Running a production service on free tiers: expiry, cold starts, and what to monitor
- Testing at several levels, from pure functions to end-to-end browser flows
- Measuring a product with analytics and reading the funnel, not just the traffic

## Motivation

Glossio started from a simple frustration: most language apps reward opening the app, not learning the language. The goal is a tool that treats learning as real study, with depth over dopamine, and that real learners can use for free.

## Author

Built by [felipetmasiero](https://github.com/felipetmasiero).

## License

[MIT](LICENSE)
