# Mercury Agency

A full-stack web development agency website with a cinematic 3D hero landing page, client order tracking portal, and admin dashboard.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/mercury run dev` — run the frontend (port 24732)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string
- Required env: `CLERK_SECRET_KEY`, `CLERK_PUBLISHABLE_KEY`, `VITE_CLERK_PUBLISHABLE_KEY` — Clerk auth (auto-provisioned)

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, Wouter routing, Tailwind v4, Framer Motion, React Three Fiber + Three.js, GSAP
- Auth: Clerk (Replit-managed, cookie-based on web)
- API: Express 5 with `@clerk/express` middleware
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)

## Where things live

- `lib/api-spec/openapi.yaml` — single source of truth for all API contracts
- `lib/db/src/schema/orders.ts` — orders table schema
- `artifacts/api-server/src/routes/orders.ts` — order CRUD + guest tracking
- `artifacts/api-server/src/routes/admin.ts` — admin-only endpoints
- `artifacts/api-server/src/middlewares/auth.ts` — requireAuth / requireAdmin middleware
- `artifacts/mercury/src/pages/` — all frontend pages

## Product

**Mercury** is a boutique web development agency site with:
- **Landing page** — cinematic 3D hero (React Three Fiber, GSAP ScrollTrigger), services, process, CTA
- **Order tracking** (`/track`) — guests enter an Order ID (e.g. `MRC-001`) to see status
- **Client dashboard** (`/dashboard`) — authenticated clients see their order history
- **Admin dashboard** (`/admin`) — full orders table, status updates, stats (role: `admin` in Clerk publicMetadata)
- **Auth** — Clerk with Guest/Client/Admin roles; admin role set via `publicMetadata.role = "admin"` in Clerk dashboard

## Architecture decisions

- WebGL detection at module load to skip Three.js Canvas when GPU is unavailable (graceful CSS fallback)
- Order IDs are human-readable strings (`MRC-001`) separate from numeric DB primary keys
- Admin role checked via `publicMetadata.role === "admin"` from Clerk session claims — set this in the Clerk dashboard
- Clerk proxy middleware mounted before body parsers (streams raw bytes)
- `format: email` omitted from OpenAPI spec to avoid Zod v4 incompatibility with Orval

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- To make a user an admin: in Clerk dashboard → Users → select user → Public Metadata → set `{ "role": "admin" }`
- Always run `pnpm run typecheck:libs` after changing `lib/*` packages before checking artifact typechecks
- Re-run codegen after any OpenAPI spec change: `pnpm --filter @workspace/api-spec run codegen`
- `tailwindcss({ optimize: false })` in vite.config.ts is required for Clerk themes CSS layer ordering in prod
