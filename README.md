# 🔥 Habit Tracker con Streaks Master

A production-ready **habit tracking application** built with **TypeScript** and **Next.js**, following **Clean Architecture** principles. Track your daily habits, maintain streaks, and visualise your progress over time.

---

## ✨ Features

- 📋 **Flexible Habits** — Daily, weekly, or custom day-of-week schedules
- 🔥 **Streak Engine** — Automatic current & longest streak calculation
- 📊 **Progress Summary** — Completion rates, top streaks, and daily overview
- 🏗️ **Clean Architecture** — Strict layer separation with no leaking abstractions
- 🧪 **Fully Tested** — Unit tests for domain logic and use cases
- 🔒 **Type-Safe** — Strict TypeScript throughout all layers

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** ≥ 18.17.0
- **npm** ≥ 9.x (or pnpm / yarn)

### Installation

```bash
# 1. Install dependencies
npm install

# 2. Set up environment
cp .env.example .env.local

# 3. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

### Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Next.js development server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run type-check` | TypeScript type checking (no emit) |
| `npm run lint` | ESLint static analysis |
| `npm run lint:fix` | ESLint with auto-fix |
| `npm run format` | Format source files with Prettier |
| `npm run format:check` | Check formatting without changes |
| `npm test` | Run Jest test suite |
| `npm run test:coverage` | Run tests with coverage report |

---

## 🌐 REST API Reference

All API requests require the `X-User-Id` header (in production this would be derived from a verified JWT).

### Habits

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/habits` | List all habits for the user |
| `GET` | `/api/habits?dueToday=true` | List habits due today |
| `POST` | `/api/habits` | Create a new habit |
| `GET` | `/api/habits/:id` | Get a specific habit |
| `PATCH` | `/api/habits/:id` | Update name / description |
| `POST` | `/api/habits/:id?action=archive` | Archive (soft-delete) a habit |
| `DELETE` | `/api/habits/:id` | Permanently delete a habit |
| `POST` | `/api/habits/:id/completions` | Mark habit as completed |
| `DELETE` | `/api/habits/:id/completions` | Un-mark a completion |

### Streaks

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/streaks` | Aggregate streak summary |

### Example Requests

```bash
# Create a daily habit
curl -X POST http://localhost:3000/api/habits \
  -H "X-User-Id: user-123" \
  -H "Content-Type: application/json" \
  -d '{"name":"Morning Run","description":"2km jog","frequencyType":"daily"}'

# Mark it as done today
curl -X POST http://localhost:3000/api/habits/<HABIT_ID>/completions \
  -H "X-User-Id: user-123"

# Get your streak summary
curl http://localhost:3000/api/streaks \
  -H "X-User-Id: user-123"

# Create a custom-frequency habit (Mon, Wed, Fri)
curl -X POST http://localhost:3000/api/habits \
  -H "X-User-Id: user-123" \
  -H "Content-Type: application/json" \
  -d '{"name":"Gym","frequencyType":"custom","daysOfWeek":[1,3,5],"description":""}'
```

---

## 🏗️ Clean Architecture

This project strictly follows the **Clean Architecture** pattern. Every source file belongs to exactly one layer, and dependencies only point **inward**.

```
interfaces → application → domain
infrastructure → application → domain
```

### Layer Overview

```
src/
├── domain/             # 💎 Business rules (zero external dependencies)
│   ├── entities/       #   Habit, User (aggregates with invariants)
│   ├── value-objects/  #   HabitId, HabitName, Frequency, Streak
│   ├── repositories/   #   IHabitRepository, IUserRepository (interfaces)
│   ├── services/       #   StreakCalculatorService (cross-entity logic)
│   └── errors/         #   DomainError, NotFoundError, UnauthorizedError
│
├── application/        # 🎯 Use cases (orchestrates domain objects)
│   ├── use-cases/      #   One class per use case, execute(dto) method
│   ├── dtos/           #   Input/output contracts (no domain entities exposed)
│   ├── mappers/        #   Domain entity ↔ DTO translation
│   └── ports/          #   IIdGenerator (infrastructure abstraction)
│
├── infrastructure/     # ⚙️ I/O implementations (DB, APIs, external services)
│   ├── repositories/   #   InMemoryHabitRepository, InMemoryUserRepository
│   ├── id/             #   UuidGenerator (implements IIdGenerator)
│   └── container/      #   Dependency injection composition root
│
└── interfaces/         # 🌐 Entry points (HTTP handlers, controllers)
    └── http/
        └── helpers/    #   apiResponse, parseUserId
```

> **Next.js app router** pages and API routes live in `src/app/` and call into
> `src/interfaces/` helpers and `src/infrastructure/container/` — they never
> touch domain entities directly.

### Layer Rules at a Glance

| Layer | Can import from | Cannot import from |
|---|---|---|
| `domain` | Only itself | Everything else |
| `application` | `domain`, itself | `infrastructure`, `interfaces` |
| `infrastructure` | `domain`, `application`, itself | `interfaces` |
| `interfaces` | `application`, itself | `domain` directly, `infrastructure` directly |

### Forbidden Patterns

- ❌ Business logic in API routes or controllers
- ❌ ORM types leaking into application or domain
- ❌ Use cases importing from infrastructure
- ❌ `any` used to bypass layer contracts
- ❌ Direct repository calls from the UI or route handlers

---

## 📁 Project Structure

```
.
├── src/
│   ├── app/                        # Next.js App Router
│   │   ├── api/
│   │   │   ├── habits/             # /api/habits routes
│   │   │   │   └── [habitId]/
│   │   │   │       └── completions/
│   │   │   └── streaks/            # /api/streaks route
│   │   ├── dashboard/              # Dashboard UI page
│   │   ├── layout.tsx
│   │   ├── page.tsx                # Landing page
│   │   └── globals.css
│   │
│   ├── domain/                     # Layer 1 — core business rules
│   ├── application/                # Layer 2 — use cases
│   ├── infrastructure/             # Layer 3 — implementations
│   └── interfaces/                 # Layer 4 — HTTP helpers / controllers
│
├── CLAUDE.md                       # Global architecture contract
├── architecture.json               # Machine-readable layer rules
├── package.json
├── tsconfig.json
├── next.config.js
├── jest.config.ts
├── .eslintrc.json
└── .prettierrc
```

---

## 🔄 Swapping the Database

The default persistence is **in-memory** (data is lost on server restart). To connect a real database:

1. Create a new repository in `src/infrastructure/repositories/`, e.g. `PostgresHabitRepository.ts`
2. Implement the `IHabitRepository` interface from `src/domain/repositories/`
3. Update `src/infrastructure/container/container.ts` to instantiate your new repository
4. Add the `DATABASE_URL` env var to `.env.local`

No code outside of `infrastructure/` needs to change. ✅

---

## 🧪 Testing Strategy

| Layer | Test type | Location |
|---|---|---|
| Domain | Unit — pure functions, no I/O | `src/domain/__tests__/` |
| Application | Integration — real use cases + in-memory repo | `src/application/__tests__/` |
| Infrastructure | Integration — repository read/write cycles | `src/infrastructure/__tests__/` |

---

## 📄 License

MIT — free to use and modify.
