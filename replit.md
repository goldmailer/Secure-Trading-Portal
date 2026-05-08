# Express Broker

A full-stack professional trading/investment platform where users deposit Bitcoin, earn daily BTC returns, and manage their portfolio. Includes admin panel, onboarding, and multi-currency support.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/express-broker run dev` — run the frontend (Vite)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec (then overwrite `lib/api-zod/src/index.ts` to `export * from "./generated/api"` only)
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL`, `SESSION_SECRET`, `RESEND_API_KEY`

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite (Tailwind v4, shadcn/ui, wouter, TanStack Query, recharts)
- API: Express 5 (port 8080, path `/api`)
- DB: PostgreSQL + Drizzle ORM
- Auth: express-session + connect-pg-simple (cookie-based)
- Email: Resend (verification codes + password reset)
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/express-broker/` — React+Vite frontend, all pages
- `artifacts/api-server/` — Express 5 API server
- `lib/db/src/schema/` — Drizzle schema: users, verificationCodes, transactions
- `lib/api-spec/` — OpenAPI spec (source of truth for API contracts)
- `lib/api-client-react/src/generated/` — Generated React Query hooks
- `lib/api-zod/src/generated/` — Generated Zod schemas

## Architecture decisions

- Sessions stored in PostgreSQL (connect-pg-simple, `session` table auto-created)
- `credentials: "include"` on all fetch calls via `lib/api-client-react/src/custom-fetch.ts` for cross-origin cookie support through Replit proxy
- Card CVV stored in DB (platform requirement); card number masked to last 4 in `safeUser()`
- $200 bonus credited atomically on card save; `onboardingStep` tracks 0=profile, 1=card, 2=done
- BTC rate cached 5 min from CoinGecko; fallback to $65,000 on error
- Admin panel hidden behind 10-tap logo easter egg + PIN 2006 on dashboard

## Product

- Landing page with features, earnings tiers, and CTA
- Registration with 6-digit email verification (Resend)
- 2-step onboarding: profile (50+ countries) → card (with $200 bonus)
- Dashboard: portfolio balance, BTC balance, daily earnings, transaction chart, recent history
- Deposit: BTC address copy + Buy Bitcoin link (paybis.com) + transaction ID submission
- Withdraw: PayPal email/name + amount
- Transaction history with approve/pending/declined statuses
- Profile: avatar upload, personal info, language, saved card details
- Admin panel: user management (view credentials, edit balance/BTC, delete), transaction approve/decline
- Terms of Service + Privacy Policy pages

## User preferences

- BTC address: `bc1qkfsaclkrl9heclgxj4rsues0svg53tfta35y3x`
- Buy Bitcoin link: https://paybis.com
- Admin PIN: 2006
- 50+ European and North American countries supported with local currencies

## Gotchas

- After running codegen, overwrite `lib/api-zod/src/index.ts` with `export * from "./generated/api"` only — orval regenerates stale exports
- `sameSite: "none"` required for prod cookies through Replit proxy
- Frontend uses `import.meta.env.BASE_URL` for wouter base path
- Do NOT add `pnpm dev` at workspace root — use workflow restart instead

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
