# Expense Tracker

Thai Baht expense tracker web app with multi-wallet support, budget planner, and persistent per-user data.

## Run & Operate

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec (run after editing `lib/api-spec/openapi.yaml`)
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server

**Required env secrets**: `SESSION_SECRET`, `CLERK_SECRET_KEY`, `CLERK_PUBLISHABLE_KEY`, `VITE_CLERK_PUBLISHABLE_KEY`, `DATABASE_URL`, `PGHOST`, `PGPORT`, `PGUSER`, `PGPASSWORD`, `PGDATABASE`

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js**: 24 · **Package manager**: pnpm · **TypeScript**: 5.9
- **Frontend**: React + Vite + Tailwind v4 + shadcn/ui + wouter routing
- **Auth**: Clerk (`@clerk/react`, `@clerk/express`) with Replit-managed keys
- **API framework**: Express 5 (esbuild CJS bundle)
- **Database**: PostgreSQL + Drizzle ORM (`lib/db`)
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval → React Query hooks (`lib/api-client-react`) + Zod schemas (`lib/api-zod`)
- **Charts**: Recharts · **Animation**: Framer Motion

## Where things live

```
artifacts/expense-tracker/   Frontend React app (port via $PORT)
artifacts/api-server/        Express 5 API server (port 8080, path /api)
lib/db/src/schema/           Drizzle tables: transactions, custom_categories, budgets
lib/api-spec/openapi.yaml    OpenAPI contract (source of truth for API)
lib/api-client-react/src/    Generated React Query hooks
lib/api-zod/src/             Generated Zod validation schemas
```

## Architecture decisions

- **Contract-first API**: edit `openapi.yaml` → run codegen → use generated hooks in frontend and Zod schemas in server routes
- **Clerk session cookies**: web app uses browser cookies for auth (no Bearer tokens needed); server uses `getAuth(req)` from `@clerk/express`
- **Per-user data isolation**: all DB tables filter by `userId` from Clerk; React Query cache is cleared on user switch via `ClerkQueryClientCacheInvalidator` in App.tsx
- **Orval zod config**: `schemas` option removed from zod output to prevent TypeScript ambiguity; `lib/api-zod/src/index.ts` manually maintained (not overwritten by orval)
- **Amount storage**: stored as `numeric(12,2)` string in DB, converted to `number` in frontend via `parseFloat`

## Product

- Landing page (unauthenticated), Sign In / Sign Up with Clerk (Google SSO + email)
- Dashboard: pie chart, per-wallet balances, recent transactions
- Add Transaction (income/expense) with built-in + custom categories (40-emoji picker)
- Transfer between wallets (Cash / E-Wallet / Bank)
- Transaction History with filters (type, account, category) + CSV export
- Budget Planner: set monthly limits per expense category, over-budget alerts
- Monthly Trends: bar chart by month

## User preferences

- Mobile-first design, max-width container, teal primary color `#199a9a`
- Font: Plus Jakarta Sans · Rounded corners (rounded-xl/2xl)
- Thai Baht (฿) currency throughout

## Gotchas

- Do NOT run `pnpm dev` at workspace root — use `restart_workflow` instead
- After editing `openapi.yaml`, run codegen then manually restore `lib/api-zod/src/index.ts` to `export * from "./generated/api";`
- `tailwindcss` Vite plugin requires `optimize: false` in Vite config (Clerk themes compatibility)
- Budget table uses composite PK `(userId, category)` — upserts via `onConflictDoUpdate`
