# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: SQLite (better-sqlite3) — stored at `artifacts/api-server/database.db`
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (ESM bundle)
- **Auth**: JWT (jsonwebtoken + bcryptjs), secret: `lms_jwt_secret_2024`

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   ├── api-server/         # Express API server
│   │   ├── src/
│   │   │   ├── routes/     # health, auth, subjects, videos, progress, chat
│   │   │   ├── middlewares/auth.ts  # JWT auth middleware
│   │   │   └── lib/database.ts     # SQLite setup + seed data
│   │   └── database.db     # SQLite database (auto-created)
│   └── lms/                # React + Vite frontend (LMS)
│       └── src/
│           ├── context/AuthContext.tsx   # Auth state context
│           ├── components/Navbar.tsx     # Top navigation
│           ├── components/Chatbot.tsx    # AI chatbot component
│           └── pages/
│               ├── Home.tsx
│               ├── Login.tsx
│               ├── Register.tsx
│               ├── SubjectOverview.tsx
│               ├── VideoPlayer.tsx
│               └── Profile.tsx
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # (legacy) Drizzle ORM — not used for LMS
├── scripts/                # Utility scripts
├── pnpm-workspace.yaml     # pnpm workspace (artifacts/*, lib/*, lib/integrations/*, scripts)
├── tsconfig.base.json      # Shared TS options
├── tsconfig.json           # Root TS project references
└── package.json            # Root package with hoisted devDeps
```

## LMS Features

- **Auth**: Register/Login with JWT tokens stored in localStorage
- **Subjects**: JavaScript Fundamentals and Python Basics (seeded automatically)
- **Video Player**: YouTube embed with locked/unlocked progression
- **AI Chatbot**: Hugging Face BlenderBot below each video
- **Progress Tracking**: Per-video completion with subject-level percent stats
- **Profile**: User info with progress per subject

## API Routes

All routes under `/api`:
- `GET /api/healthz` — health check
- `POST /api/auth/register` — register new user
- `POST /api/auth/login` — login
- `GET /api/profile` — user profile + progress (auth required)
- `GET /api/subjects` — all published subjects
- `GET /api/subjects/:id` — subject detail
- `GET /api/subjects/:id/tree` — subject with sections/videos + lock status (auth)
- `GET /api/videos/:id` — video detail + prev/next (auth)
- `GET /api/progress/:subjectId` — subject progress (auth)
- `POST /api/progress/video/:videoId` — update progress (auth)
- `POST /api/chat` — AI chatbot via Hugging Face (auth)

## SQLite Schema

- **users**: id, email, password_hash, name, created_at
- **subjects**: id, title, slug, description, is_published
- **sections**: id, subject_id, title, order_index
- **videos**: id, section_id, title, description, youtube_url, order_index, duration_seconds
- **video_progress**: id, user_id, video_id, is_completed, last_position_seconds (UNIQUE user+video)
- **refresh_tokens**: id, user_id, token_hash, expires_at, revoked_at

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references.

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references

## Packages

### `artifacts/api-server` (`@workspace/api-server`)

Express 5 API server. Routes live in `src/routes/`. Uses better-sqlite3 for persistence.

- `pnpm --filter @workspace/api-server run dev` — run the dev server
- `pnpm --filter @workspace/api-server run build` — production esbuild bundle

### `artifacts/lms` (`@workspace/lms`)

React + Vite frontend.

- `pnpm --filter @workspace/lms run dev` — run dev server
- `pnpm --filter @workspace/lms run build` — production build

### `lib/api-spec` (`@workspace/api-spec`)

Owns the OpenAPI 3.1 spec (`openapi.yaml`) and the Orval config (`orval.config.ts`).

Run codegen: `pnpm --filter @workspace/api-spec run codegen`
