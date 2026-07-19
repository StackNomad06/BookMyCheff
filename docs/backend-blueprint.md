# Backend Architecture Blueprint

> **Purpose:** Reusable architecture blueprint for building modular Express.js + TypeScript + PostgreSQL backend services. Covers folder structure, middleware, validation, caching, auth, testing, deployment, and coding conventions.
> **Stack:** Express 5, TypeScript 5.4, Drizzle ORM, PostgreSQL, Redis, Zod 4, Vitest, Docker, PM2.

---

## Table of Contents

- [1. Architecture Overview](#1-architecture-overview)
- [2. Technology Stack](#2-technology-stack)
- [3. Design Principles](#3-design-principles)
- [4. Complete Folder Structure](#4-complete-folder-structure)
- [5. Entry Point & Bootstrap Flow](#5-entry-point--bootstrap-flow)
- [6. Environment & Configuration Management](#6-environment--configuration-management)
- [7. Database Layer](#7-database-layer)
- [8. External Service Replacement Strategy](#8-external-service-replacement-strategy)
- [9. Module Architecture (Feature Modules)](#9-module-architecture-feature-modules)
- [10. Request Lifecycle](#10-request-lifecycle)
- [11. Middleware](#11-middleware)
- [12. Authentication & Authorization](#12-authentication--authorization)
- [13. Validation Strategy](#13-validation-strategy)
- [14. Error Handling](#14-error-handling)
- [15. Response Formatting](#15-response-formatting)
- [16. Logging](#16-logging)
- [17. Caching Layer (Redis)](#17-caching-layer-redis)
- [18. File Uploads & Storage](#18-file-uploads--storage)
- [19. Analytics & Notifications](#19-analytics--notifications)
- [20. API Design & Route Organization](#20-api-design--route-organization)
- [21. Testing Strategy](#21-testing-strategy)
- [22. Docker & Deployment](#22-docker--deployment)
- [23. CI/CD Pipeline](#23-cicd-pipeline)
- [24. Coding Conventions](#24-coding-conventions)
- [25. Reusable Design Patterns](#25-reusable-design-patterns)
- [26. Dependencies Reference](#26-dependencies-reference)
- [27. Environment Variables Reference](#27-environment-variables-reference)
- [28. Things Every Future Backend Should Preserve](#28-things-every-future-backend-should-preserve)
- [29. Improvement Recommendations](#29-improvement-recommendations)

---

## 1. Architecture Overview

This is a **modular, feature-based Express.js REST API** built with TypeScript. The architecture follows a clean layered pattern:

```
HTTP Request
  → Express Middleware (auth, validation, rate-limit, logging)
    → Route Handler
      → Controller (thin, request/response shaping)
        → Service (business logic, orchestration)
          → Repository (database access via Drizzle ORM)
            → PostgreSQL Database
```

### Key Architectural Decisions

| Decision | Approach | Why |
|---|---|---|
| Module organization | Feature-based folders | Each domain is self-contained with its own controller, service, repository, schemas, types, and routes |
| Validation | Zod schemas with parse functions | Type-safe validation with inferred TypeScript types |
| Database ORM | Drizzle ORM | Type-safe SQL queries, lightweight, excellent Postgres support |
| Caching | Redis with middleware-level caching | Reduces DB load for read-heavy endpoints |
| Auth | Custom session-based auth (cookie + Bearer token) | Full control over session lifecycle, OAuth via provider |
| Error handling | Typed AppError class + global error middleware | Consistent error responses across all endpoints |
| Logging | Winston with daily rotate files | Structured JSON logging with file rotation |
| Testing | Vitest (unit, integration, e2e) | Fast, modern test runner with ESM support |

---

## 2. Technology Stack

| Category | Technology | Purpose |
|---|---|---|
| **Runtime** | Node.js 20+ | JavaScript runtime |
| **Language** | TypeScript ~5.4 | Type-safe development |
| **Package Manager** | pnpm 10.x | Fast, disk-efficient package manager |
| **Framework** | Express 5.x | HTTP server framework |
| **ORM** | Drizzle ORM 0.45+ | Type-safe PostgreSQL queries |
| **Database** | PostgreSQL 15+ (via `pg` driver) | Primary data store |
| **Cache** | Redis 7 | Caching, sorted sets (leaderboards) |
| **Validation** | Zod 4.x | Runtime validation + TypeScript type inference |
| **Logging** | Winston + winston-daily-rotate-file | Structured logging with rotation |
| **Auth Provider** | OAuth provider (Google, etc.) | OAuth, PKCE, session management |
| **Storage** | S3-compatible storage (AWS S3, R2, MinIO) | File/media uploads |
| **Analytics** | Mixpanel (or equivalent) | User behavior tracking |
| **Notifications** | Slack Webhooks (or equivalent) | Operational alerts |
| **Image Processing** | Sharp | Image compression before upload |
| **File Uploads** | Multer | Multipart form handling |
| **AI/ML** | External AI API (e.g., Gemini, OpenAI) | Image processing, generation |
| **Process Manager** | PM2 (cluster mode) | Production process management |
| **Testing** | Vitest | Unit, integration, and e2e tests |
| **Build** | TypeScript compiler (`tsc`) | Compilation to JavaScript |
| **Containerization** | Docker + Docker Compose | Deployment packaging |
| **CI/CD** | GitHub Actions | Automated deployment |
| **Hosting** | AWS EC2 (backend) + S3/CloudFront (frontend) | Production infrastructure |

---

## 3. Design Principles

1. **Feature-Based Modularity**: Each domain (e.g., users, products, orders) is a self-contained module with its own files. No shared service registries or global state.

2. **Layered Architecture**: Strict separation between Controller → Service → Repository layers. Controllers never access the database directly. Repositories never contain business logic.

3. **Fail Gracefully**: Redis failures don't crash the app. Cache misses serve fresh data. Rate limiter degrades to no-limit if in-memory state is too large.

4. **Validation at Boundaries**: Zod schemas validate at the middleware layer (request validation) and at the parse-function layer (type narrowing). Services trust their inputs.

5. **Typed Everything**: Strict TypeScript with `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`. Schema validation errors produce typed `AppError` instances.

6. **No Premature Abstraction**: Shared patterns (auth resolution, error handling) are extracted as utilities but not over-abstracted. Each module can have its own conventions where needed.

7. **Structured Observability**: Every request gets a UUID. Every log entry is structured JSON. Every error is categorized as operational vs. programming.

---

## 4. Complete Folder Structure

```
BACKEND/
├── src/
│   ├── server.ts                          # Entry point: creates HTTP server, registers shutdown handlers
│   ├── app.ts                             # Express app setup: middleware, CORS, routes, error handling
│   ├── router.ts                          # Central API router: mounts all feature module routes under /api/v1
│   │
│   ├── config/
│   │   ├── env.ts                         # Environment variable loading, validation, and export (Zod schema)
│   │   └── database.ts                    # Database client factory functions (thin wrappers)
│   │
│   ├── database/
│   │   ├── client.ts                      # Drizzle ORM client + PostgreSQL connection pool
│   │   └── schema.ts                      # ALL Drizzle table definitions, relations, and enums in one file
│   │
│   ├── lib/                               # Shared utilities used across all modules
│   │   ├── AppError.ts                    # Custom error class with statusCode, code, message, details
│   │   ├── api-response.ts                # sendSuccess() and sendError() response helpers
│   │   ├── async-handler.ts               # Wraps async route handlers to catch errors and forward to error middleware
│   │   ├── cache.middleware.ts             # Redis caching middleware, cache keys, TTL constants, invalidation helpers
│   │   ├── compress-image.ts              # Sharp-based image compression (JPEG, PNG, WebP)
│   │   ├── event-name.ts                  # Maps HTTP method + path to human-readable analytics event names
│   │   ├── logger.ts                      # Winston logger factory with daily rotate file transports
│   │   ├── analytics.ts                   # Analytics client (trackEvent, identifyUser)
│   │   ├── prompts.ts                     # AI prompt templates
│   │   ├── redis.ts                       # Redis singleton manager with get/set/del/sorted-set operations
│   │   └── slack-notifier.ts              # Slack webhook notification client
│   │
│   ├── middleware/
│   │   ├── admin-auth.middleware.ts       # requireAdmin: checks admin session + isAllowed flag
│   │   ├── error.middleware.ts            # Global error handler: AppError → structured JSON response
│   │   ├── not-found.middleware.ts        # 404 handler for unmatched routes
│   │   ├── rate-limit.middleware.ts        # In-memory rate limiter (120 req/min per client)
│   │   ├── request-logging.middleware.ts   # Request ID generation, timing, analytics tracking
│   │   └── validate.middleware.ts          # Generic Zod validation middleware (body, query, params)
│   │
│   └── modules/                           # Feature modules — each is self-contained
│       ├── auth/                          # Authentication (OAuth, sessions, login history)
│       ├── users/                         # User profile management (admin + self-service)
│       ├── media/                         # File upload/download/replace/delete
│       ├── feedback/                      # User feedback submission
│       ├── support/                       # Support ticket system
│       ├── verification/                  # OTP verification
│       ├── onboarding/                    # User onboarding completion
│       ├── admins/                        # Admin management (pre-registration, binding)
│       └── <your-domain>/                 # Add your feature modules here
│
├── tests/
│   ├── unit/                              # Pure function tests (schemas, services with mocked deps)
│   ├── integration/                       # Route-level tests (mock req/res, real middleware chain)
│   └── e2e/                               # Full API endpoint tests
│
├── drizzle/
│   ├── *.sql                              # Auto-generated migration SQL files
│   ├── meta/
│   │   ├── _journal.json                  # Migration journal
│   │   └── *_snapshot.json                # Schema snapshots per migration
│   └── seed/                              # Database seed scripts and data
│       ├── seed.ts                        # Main seed script
│       └── data/                          # Seed data files
│
├── scripts/                               # One-off data processing scripts
├── docs/                                  # Project documentation
├── dist/                                  # Compiled JavaScript output
│
├── package.json                           # Dependencies, scripts, package manager config
├── tsconfig.json                          # TypeScript configuration (strict mode)
├── tsconfig.build.json                    # Build-specific TS config
├── drizzle.config.ts                      # Drizzle Kit configuration (migrations, schema path)
├── vitest.config.ts                       # Vitest test runner configuration
├── ecosystem.config.cjs                   # PM2 process manager configuration
├── Dockerfile                             # Multi-stage Docker build
├── .dockerignore                          # Docker build exclusions
├── .env                                   # Local environment variables (gitignored)
├── .env.example                           # Documented environment variable template
└── .gitignore                             # Git exclusions
```

### Why Each Folder Exists

| Folder | Purpose |
|---|---|
| `src/config/` | Centralized configuration that runs once at startup. Env validation, DB client creation. |
| `src/database/` | All database-related code: connection, schema. Single source of truth for data layer. |
| `src/lib/` | Cross-cutting concerns shared by all modules: error handling, logging, caching, utilities. |
| `src/middleware/` | Express middleware that runs before route handlers: auth, validation, rate limiting, logging. |
| `src/modules/` | Feature-based domain organization. Each module is a vertical slice of the application. |
| `tests/` | Mirrors `src/` structure. Unit tests validate pure logic; integration tests validate route chains. |
| `drizzle/` | Database migrations (auto-generated) and seed scripts (manual). |
| `scripts/` | Standalone data processing utilities not part of the running application. |

---

## 5. Entry Point & Bootstrap Flow

### Bootstrap Sequence

```mermaid
graph TD
    A[server.ts] --> B[createServer from app]
    B --> C[server.listen on PORT]
    C --> D[Register SIGINT/SIGTERM handlers]
    D --> E[Register unhandledRejection handler]
    D --> F[Register uncaughtException handler]

    G[app.ts] --> H[Create Express app]
    H --> I[Apply helmet security headers]
    I --> J[Apply CORS with origin whitelist]
    J --> K[Apply JSON body parser 10mb limit]
    K --> L[Apply URL-encoded parser]
    L --> M[Apply requestLoggingMiddleware]
    M --> N[Apply rateLimitMiddleware]
    N --> O[Mount /health endpoint]
    O --> P[Mount auth routes]
    P --> Q[Mount /api/v1 and /api routes]
    Q --> R[Apply notFoundMiddleware]
    R --> S[Apply errorMiddleware]
```

### server.ts (`src/server.ts`)

The entry point creates an HTTP server wrapping the Express app, starts listening on the configured port, and registers:

1. **Graceful shutdown handlers** (`SIGINT`, `SIGTERM`) that close the HTTP server and then the database pool.
2. **Global error handlers** (`unhandledRejection`, `uncaughtException`) that log errors and exit the process.

### app.ts (`src/app.ts`)

The Express app is configured in this order:

1. `helmet()` — Security headers
2. `cors()` — Cross-origin with configurable origin whitelist
3. `express.json()` — Body parsing (10mb limit)
4. `express.urlencoded()` — URL-encoded body parsing
5. `requestLoggingMiddleware` — Request ID + timing + analytics tracking
6. `rateLimitMiddleware` — In-memory rate limiting
7. Route mounting (`/health`, `/api/v1`, `/api`)
8. `notFoundMiddleware` — 404 for unmatched routes
9. `errorMiddleware` — Global error handler

### router.ts (`src/router.ts`)

Central router that mounts all feature module routes under `/api/v1`. Also includes a health check at `/api/v1/health`.

---

## 6. Environment & Configuration Management

### Approach

Environment variables are loaded once at startup using `dotenv`, then validated and transformed using a **Zod schema** in `src/config/env.ts`. If validation fails, the process crashes immediately with a descriptive error. The validated, frozen object is exported as `env`.

### Pattern

```typescript
// src/config/env.ts
import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(8000),
  DATABASE_URL: z.string().trim().min(1),
  // ... more variables
});

const parsedEnv = envSchema.safeParse(process.env);
if (!parsedEnv.success) {
  throw new Error(`Invalid environment variables:\n${JSON.stringify(z.treeifyError(parsedEnv.error), null, 2)}`);
}

export const env = Object.freeze(parsedEnv.data);
export type Env = typeof env;
```

### Key Decisions

- **Crash on invalid config**: Better to fail fast at startup than to have runtime errors.
- **`Object.freeze()`**: Prevents accidental mutation of env values.
- **Exported type**: `Env` type enables type-safe access throughout the codebase.
- **Default values**: Sensible defaults for development, strict validation for production-required values.
- **Transform functions**: `CORS_ORIGINS` is a comma-separated string that gets parsed into an array.

---

## 7. Database Layer

### Implementation

The database layer consists of two core files:

1. **`src/database/client.ts`** — Creates the Drizzle ORM instance with a PostgreSQL connection pool.
2. **`src/database/schema.ts`** — Defines ALL tables, relations, and enums in a single file.

### Connection Pool Configuration

```typescript
const pool = new Pool({
  connectionString: env.DATABASE_URL,
  ssl: env.NODE_ENV === "production" ? { rejectUnauthorized: false } : false,
  max: 5,                          // Max connections in pool
  idleTimeoutMillis: 20000,        // Close idle connections after 20s
  connectionTimeoutMillis: 10000,  // Fail if can't connect in 10s
});
```

### Schema Organization

All tables are defined in a single `schema.ts` file. This is intentional:

- **Single source of truth** for the entire data model.
- **Drizzle relations** are co-located with their tables.
- **Migration generation** reads from this single file.
- **Trade-off**: Large file, but avoids import hell and circular dependencies.

### Key Schema Patterns

```typescript
// Table definition with indexes and foreign keys
export const users = pgTable("users", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(),
  // ... columns
}, (table) => [
  index("users_is_active_idx").on(table.isActive),
]);

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  sessions: many(sessions),
}));

// Enums
export const statusEnum = pgEnum("status", [
  "active", "inactive", "pending",
]);
```

### Repository Pattern

Each module that accesses the database has a `*.repository.ts` file:

```typescript
// Pattern: Class-based repository with exported singleton
export class UsersRepository {
  async findById(id: string) {
    const [user] = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return user;
  }
}

export const usersRepository = new UsersRepository();
```

**Key conventions:**
- Repository is a class with a singleton export.
- Methods accept typed input objects.
- Returns typed results (using `typeof table.$inferSelect` or custom interfaces).
- Uses Drizzle's query builder with type-safe column references.

---

## 8. External Service Replacement Strategy

If your project uses managed services (e.g., Supabase, Firebase) that you want to self-host, follow this pattern.

### What to Replace

| External Component | What It Does | Self-Hosted Replacement |
|---|---|---|
| Auth provider SDK | OAuth PKCE flow, cookie management | `passport-google-oauth20` or `openid-client` |
| Auth SDK (`@supabase/supabase-js`, etc.) | Admin client | Remove entirely |
| Auth SSR SDK (`@supabase/ssr`, etc.) | SSR client for cookie-based OAuth | Remove entirely |
| Auth env vars (`SUPABASE_URL`, etc.) | Provider config | Remove, replace with self-hosted config |
| Storage buckets | File upload/download | Use local filesystem, S3, or R2 |

### What Stays Identical

- `src/database/client.ts` — Already uses `pg` Pool + Drizzle ORM. No changes needed.
- `src/database/schema.ts` — Pure Drizzle schema. No external service dependencies.
- All repository files — Use Drizzle ORM queries. No external service dependencies.
- All service files (except media/storage) — No external service dependencies.
- Redis, caching, middleware, validation, error handling — No changes.

### Docker PostgreSQL Setup

Add to `docker-compose.local.yml`:

```yaml
services:
  postgres:
    image: postgres:16-alpine
    container_name: app-postgres-local
    ports:
      - "5432:5432"
    environment:
      POSTGRES_USER: app_user
      POSTGRES_PASSWORD: app_password
      POSTGRES_DB: app_db
    volumes:
      - postgres-data-local:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app_user -d app_db"]
      interval: 10s
      timeout: 5s
      retries: 5
    networks:
      - app-local

  backend:
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy
    environment:
      DATABASE_URL: postgresql://app_user:app_password@postgres:5432/app_db

volumes:
  postgres-data-local:
```

### Updated .env.example

```env
# Database (Docker PostgreSQL)
DATABASE_URL=postgresql://app_user:app_password@localhost:5432/app_db
```

### Auth Replacement Options

| Option | Complexity | Features |
|---|---|---|
| `passport-google-oauth20` | Low | Google OAuth only, mature |
| `openid-client` | Medium | OIDC-compliant, works with any provider |
| `better-auth` | Low | Modern, self-hosted, Google + more |
| Custom OAuth implementation | High | Full control, more code to maintain |

**Recommended:** Use `better-auth` or `passport-google-oauth20` for OAuth, and manage sessions in PostgreSQL (via an `auth_session` table).

### Storage Replacement Options

| Option | Complexity | Notes |
|---|---|---|
| Local filesystem | Low | Simple, no external deps, good for dev |
| AWS S3 | Medium | Production-grade |
| Cloudflare R2 | Medium | S3-compatible, cheaper, no egress fees |
| MinIO | Medium | Self-hosted S3-compatible, good for Docker |

### Migration Steps

1. Create `docker-compose.local.yml` with PostgreSQL service.
2. Update `src/config/env.ts` to remove external service env vars.
3. Delete external service client file (e.g., `src/database/supabase.ts`).
4. Update `src/config/database.ts` to only export the Drizzle `db` client.
5. Implement OAuth with chosen provider.
6. Implement file storage with chosen provider.
7. Update `media.service.ts` to use the new storage provider.
8. Run `drizzle-kit push` to initialize the database schema.
9. Run seed scripts to populate data.

---

## 9. Module Architecture (Feature Modules)

Each feature module follows a consistent structure. Here is the canonical template:

```
module-name/
├── module-name.controller.ts    # Request/response handling (thin layer)
├── module-name.service.ts       # Business logic and orchestration
├── module-name.repository.ts    # Database queries (if module needs DB)
├── module-name.routes.ts        # Express Router with route definitions
├── module-name.schemas.ts       # Zod validation schemas + parse functions
└── module-name.types.ts         # TypeScript interfaces and types
```

### Layer Responsibilities

#### Controller (`*.controller.ts`)

```typescript
export class ItemsController {
  async listItems(req: Request, res: Response): Promise<void> {
    const query = parseListItemsQuery(req.query);     // Validate input
    const result = await itemsService.listItems(query);  // Delegate to service
    res.status(200).json({ success: true, ...result });   // Shape response
  }
}
export const itemsController = new ItemsController();
```

**Rules:**
- Class with a singleton export (`new XController()`).
- Methods are `async` and accept `(req, res)`.
- Never access the database directly.
- Call validation parse functions or rely on middleware.
- Delegate to service methods.
- Send responses using `res.json()` or the `sendSuccess`/`sendError` helpers.

#### Service (`*.service.ts`)

```typescript
export class ItemsService {
  private async requireSession(req: Request) {
    const session = await authService.resolveCurrentSession(req);
    if (!session) {
      throw new AppError({ statusCode: 401, code: "UNAUTHORIZED", message: "Not authenticated" });
    }
    return session;
  }

  async createItem(req: Request, input: CreateItemBody) {
    const session = await this.requireSession(req);       // Auth check
    const item = await itemsRepository.create({ ...input, userId: session.userId });
    trackEvent("Item Created", session.userId, { itemId: item.id });  // Analytics
    return item;
  }
}
export const itemsService = new ItemsService();
```

**Rules:**
- Class with a singleton export.
- Contains all business logic and orchestration.
- Calls repositories for database access.
- Throws `AppError` for error conditions.
- Calls analytics (`trackEvent`) for user actions.
- Private helper methods for common patterns (e.g., `requireSession`).

#### Repository (`*.repository.ts`)

```typescript
export class ItemsRepository {
  async findAll(filter: { categoryId?: string }) {
    const condition = this.buildFilterCondition(filter);
    const [rows, countResult] = await Promise.all([
      db.select().from(items).where(condition),
      db.select({ count: sql`count(*)::int` }).from(items).where(condition),
    ]);
    return { rows, total: countResult[0]?.count ?? 0 };
  }
}
export const itemsRepository = new ItemsRepository();
```

**Rules:**
- Class with a singleton export.
- Only file that imports Drizzle ORM table definitions.
- Contains all database query logic.
- Private helper methods for complex query building.
- Returns raw or lightly shaped database rows.

#### Routes (`*.routes.ts`)

```typescript
export const itemsRouter = Router();

itemsRouter.post(
  "/",
  validateRequest({ body: createItemBodySchema }),
  asyncHandler((req, res) => itemsController.createItem(req, res)),
);
```

**Rules:**
- Creates and exports an Express `Router`.
- Each route uses `asyncHandler` to wrap the controller call.
- Validation is applied via `validateRequest` middleware or parse functions.
- Admin-only routes use `asyncHandler(requireAdmin)` before the handler.
- Caching is applied via `cacheRoute()` middleware.

#### Schemas (`*.schemas.ts`)

```typescript
const createItemBodySchema = z.object({
  name: z.string().trim().min(1).max(255),
  description: z.string().trim().max(2000).optional(),
  // ...
}).strict();

export type CreateItemBody = z.infer<typeof createItemBodySchema>;

export function parseCreateItemBody(input: unknown): CreateItemBody {
  const result = createItemBodySchema.safeParse(input);
  if (!result.success) {
    throw toValidationError("Invalid create-item request", z.flattenError(result.error));
  }
  return result.data;
}
```

**Rules:**
- Zod schemas define the shape of valid input.
- `.strict()` is used to reject unknown properties.
- `.trim()` is applied to all string fields.
- Types are inferred from schemas (`z.infer<>`).
- Parse functions throw `AppError` on validation failure.
- Both middleware-level and controller-level validation use the same schemas.

#### Types (`*.types.ts`)

```typescript
export interface CreateItemInput {
  name: string;
  description?: string;
}

export interface ItemView {
  id: string;
  name: string;
  description: string | null;
  createdAt: Date;
}
```

**Rules:**
- Interfaces for service inputs, outputs, and view objects.
- No runtime code — pure type definitions.
- Views represent what gets sent to the client.

---

## 10. Request Lifecycle

```mermaid
graph TD
    A[Incoming HTTP Request] --> B[requestLoggingMiddleware]
    B --> C[rateLimitMiddleware]
    C --> D{Route matches?}
    D -->|No| E[notFoundMiddleware → 404 AppError]
    D -->|Yes| F[validateRequest middleware]
    F -->|Invalid| G[AppError → errorMiddleware → 400]
    F -->|Valid| H{requireAdmin middleware?}
    H -->|Admin route| I[admin-auth.middleware]
    I -->|Not authenticated| J[401 Response]
    I -->|Authenticated| K[cacheRoute middleware]
    H -->|User route| K
    K -->|Cache hit| L[Return cached 200 response]
    K -->|Cache miss| M[Controller method]
    M --> N[Controller calls parse functions for input]
    N --> O[Controller calls Service method]
    O --> P[Service calls authResolver for session]
    P -->|No session| Q[AppError UNAUTHORIZED]
    P -->|Has session| R[Service calls Repository method]
    R --> S[Repository executes Drizzle query]
    S --> T[Repository returns data]
    U[Service processes business logic]
    U --> V[Service calls analytics trackEvent]
    V --> W[Service returns result to Controller]
    W --> X[Controller formats response]
    X --> Y[sendSuccess → JSON response]
    Y --> Z[responseLoggingMiddleware records timing + analytics event]
```

### Detailed Flow

1. **Request arrives** at Express server.
2. **`requestLoggingMiddleware`**: Assigns a UUID `requestId`, logs `request_started`, starts timer.
3. **`rateLimitMiddleware`**: Checks in-memory rate limit (120 req/min per IP/auth key). If exceeded, calls `next(AppError)`.
4. **Route matching**: Express routes the request to the appropriate module router.
5. **`validateRequest`** (if applied): Runs Zod schemas against `req.body`, `req.query`, `req.params`. On failure, throws `AppError` with `VALIDATION_ERROR` code.
6. **`requireAdmin`** (if applied): Calls `authService.checkAdminSession(req)`. Returns 401/403 if not authenticated/not allowed.
7. **`cacheRoute`** (if applied): Checks Redis for cached response. If found, returns immediately. If not, intercepts `res.json` to cache the response before sending.
8. **Controller**: Extracts validated input, calls service method, shapes response.
9. **Service**: Resolves auth session, executes business logic, calls repository, tracks analytics.
10. **Repository**: Executes Drizzle ORM queries against PostgreSQL.
11. **Response**: Controller sends JSON via `res.json()`.
12. **`requestLoggingMiddleware` finish handler**: Logs `request_finished` with duration, sends analytics event.

---

## 11. Middleware

### Middleware Stack (in order)

| Middleware | File | Purpose |
|---|---|---|
| `helmet` | (npm) | Security headers (X-Content-Type-Options, etc.) |
| `cors` | (npm) | Cross-origin resource sharing with origin whitelist |
| `express.json` | (built-in) | JSON body parsing (10mb limit) |
| `express.urlencoded` | (built-in) | URL-encoded body parsing |
| `requestLoggingMiddleware` | `middleware/request-logging.middleware.ts` | Request ID, timing, analytics tracking |
| `rateLimitMiddleware` | `middleware/rate-limit.middleware.ts` | In-memory sliding window rate limiting |
| `validateRequest` | `middleware/validate.middleware.ts` | Zod schema validation for body/query/params |
| `requireAdmin` | `middleware/admin-auth.middleware.ts` | Admin authentication + authorization |
| `cacheRoute` | `lib/cache.middleware.ts` | Redis response caching |
| `notFoundMiddleware` | `middleware/not-found.middleware.ts` | 404 for unmatched routes |
| `errorMiddleware` | `middleware/error.middleware.ts` | Global error handler |

### Rate Limiter Details

- **Algorithm**: Fixed window (60-second windows).
- **Limit**: 120 requests per window per client.
- **Client key**: Uses `authorization` header if present, otherwise `ip` address.
- **Excluded paths**: `/health`, `/api/v1/health`.
- **Cleanup**: Evicts entries older than 2x window when map exceeds 20,000 entries.
- **Implementation**: In-memory `Map`. For distributed systems, replace with Redis-based rate limiting.

### Cache Middleware Details

- **Key builders**: Centralized in `CacheKeys` object.
- **TTL tiers**: SHORT (60s), MEDIUM (120s), LONG (300s), EXTENDED (600s).
- **Invalidation**: Dedicated `invalidate` object with pattern-based deletion.
- **No-cache bypass**: Respects `Cache-Control: no-store` header from client.
- **Graceful degradation**: If Redis is unavailable, serves without cache.

---

## 12. Authentication & Authorization

### Authentication Flow

```mermaid
sequenceDiagram
    participant Client
    participant Backend
    participant OAuthProvider
    participant PostgreSQL

    Note over Client,PostgreSQL: OAuth Login Flow
    Client->>Backend: GET /auth/google/user
    Backend->>OAuthProvider: signInWithOAuth (PKCE)
    OAuthProvider-->>Client: Redirect to Google OAuth
    Client->>Google: Authorize
    Google-->>Client: Redirect with code
    Client->>Backend: GET /auth/google/user/callback?code=...
    Backend->>OAuthProvider: exchangeCodeForSession
    OAuthProvider-->>Backend: User data (id, email, metadata)
    Backend->>PostgreSQL: Upsert users table
    Backend->>PostgreSQL: Create auth_session (token, expiresAt)
    Backend->>PostgreSQL: Create login_history
    Backend-->>Client: Set-Cookie (session token) + Redirect

    Note over Client,PostgreSQL: Session Resolution (Every Request)
    Client->>Backend: Request with Cookie/Authorization header
    Backend->>Backend: extractToken from cookie or Bearer header
    Backend->>PostgreSQL: Find session by token (not revoked, not expired)
    PostgreSQL-->>Backend: Session + User data
    Backend->>PostgreSQL: Touch session (update lastSeenAt)
    Backend->>Backend: Set res.locals.userId
```

### Token Extraction

The system supports two methods (in priority order):

1. **Bearer token**: `Authorization: Bearer <token>` header.
2. **Cookie**: `<app>_auth_token=<token>` cookie (httpOnly, secure, sameSite=lax).

### Session Management

- Sessions are stored in PostgreSQL (`auth_session` table).
- Each session has: `id`, `token`, `userId`, `expiresAt`, `lastSeenAt`, `revokedAt`.
- Sessions are "touched" (lastSeenAt updated) on each request.
- Logout revokes the session by setting `revokedAt`.
- TTL is configurable via `AUTH_SESSION_TTL_HOURS` (default: 168 hours / 7 days).

### Authorization

Two levels:

1. **User authentication**: Resolved via `authService.resolveCurrentSession(req)`. Returns `CurrentAuthSession | null`.
2. **Admin authorization**: Resolved via `authService.checkAdminSession(req)`. Checks both authentication AND `isAllowed` flag on the admin record. Applied via `requireAdmin` middleware on admin-only routes.

---

## 13. Validation Strategy

### Two-Phase Validation

**Phase 1: Middleware-level** (`validateRequest`)

Applied to routes via the `validateRequest` middleware factory:

```typescript
validateRequest({
  body: createItemBodySchema,
  query: listItemsQuerySchema,
  params: idParamSchema,
})
```

This validates the entire request before the controller runs. On failure, throws `AppError` with code `VALIDATION_ERROR`.

**Phase 2: Controller-level** (parse functions)

Controllers can also validate via parse functions for cases where middleware validation isn't applied:

```typescript
const query = parseListItemsQuery(req.query);
const { id } = parseIdParam(req.params);
```

These are Zod schemas with dedicated parse functions that throw `AppError` on failure.

### Schema Conventions

- All schemas use `.strict()` to reject unknown properties.
- All strings use `.trim()`.
- UUIDs use `z.uuid()`.
- Numbers use `z.coerce.number()` for query params (which come as strings).
- Optional fields use `.optional()` with `.default()` where appropriate.
- Discriminated unions for complex polymorphic inputs.

---

## 14. Error Handling

### AppError Class

```typescript
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details?: unknown;
  public readonly isOperational: boolean;

  constructor(options: {
    statusCode: number;
    code: string;
    message: string;
    details?: unknown;
    isOperational?: boolean;  // default: true
    cause?: unknown;
  }) { ... }
}
```

### Error Categories

| Type | `isOperational` | Behavior |
|---|---|---|
| Validation errors | `true` | Logged as `warn`, returns 400 with details |
| Auth errors | `true` | Logged as `warn`, returns 401/403 |
| Not found | `true` | Logged as `warn`, returns 404 |
| Rate limit | `true` | Logged as `warn`, returns 429 |
| Database errors | `false` | Logged as `error`, returns 500 |
| Unexpected errors | `false` | Logged as `error`, returns 500 |

### Error Response Format

```json
{
  "success": false,
  "code": "VALIDATION_ERROR",
  "message": "Request validation failed",
  "details": {
    "source": "body",
    "errors": { "fieldErrors": { "name": ["Name is required"] } }
  }
}
```

### Error Codes Convention

Error codes follow the pattern: `SCREAMING_SNAKE_CASE` describing the error type:

- `VALIDATION_ERROR`, `UNAUTHORIZED`, `FORBIDDEN`
- `NOT_FOUND`, `ALREADY_EXISTS`
- `OAUTH_EXCHANGE_FAILED`, `PROFILE_UPSERT_FAILED`
- `RATE_LIMIT_EXCEEDED`, `ROUTE_NOT_FOUND`
- `INTERNAL_SERVER_ERROR`

---

## 15. Response Formatting

### Success Response

```json
{
  "success": true,
  "data": { ... }
}
```

With pagination:
```json
{
  "success": true,
  "data": [ ... ],
  "pagination": {
    "total": 150,
    "currentPage": 1,
    "totalPages": 15,
    "limit": 10
  }
}
```

### Response Helpers

```typescript
// From src/lib/api-response.ts
sendSuccess(res, data, statusCode = 200);
sendError(res, { statusCode, code, message, details });
```

### HTTP Status Codes Used

| Code | When |
|---|---|
| 200 | Successful GET, PATCH, PUT, DELETE |
| 201 | Successful POST (creation) |
| 400 | Validation error |
| 401 | Not authenticated |
| 403 | Not authorized (admin not allowed) |
| 404 | Resource not found, route not found |
| 429 | Rate limit exceeded |
| 500 | Internal server error |
| 502 | External service failure (storage, OAuth) |

---

## 16. Logging

### Winston Logger

```typescript
// Logger creation
const logger = createLogger("module-name");

// Usage
logger.info("event_name", { key: value });
logger.warn("warning_event", { key: value });
logger.error("error_event", { key: value, error: ... });
```

### Log Transports

| Transport | File | Level | Rotation |
|---|---|---|---|
| App log | `logs/app-YYYY-MM-DD.log` | All levels | Daily, 30 days, gzipped |
| Error log | `logs/error-YYYY-MM-DD.log` | Error only | Daily, 30 days, gzipped |
| Console | stdout | All levels | Only in non-production |

### Log Format

JSON format with:
- `timestamp`: `YYYY-MM-DD HH:mm:ss`
- `level`: debug/info/warn/error
- `message`: Event name (snake_case)
- `service`: Service name from env
- `env`: Node environment
- `scope`: Module name (from child logger)
- Additional structured fields

### Log Event Naming Convention

All log events use `snake_case`:
- `request_started`, `request_finished`
- `oauth_user_start`, `oauth_user_callback_completed`
- `item_created`, `item_updated`
- `media_upload_start`, `media_upload_complete`
- `app_error`, `unhandled_error`

---

## 17. Caching Layer (Redis)

### RedisManager (Singleton)

```typescript
export class RedisManager {
  private static instance: RedisManager;
  private client: RedisClientType;
  private ready = false;

  public static getInstance(): RedisManager { ... }
  public async get(key: string): Promise<string | null> { ... }
  public async set(key: string, value: string, ttlSeconds: number): Promise<void> { ... }
  public async del(...keys: string[]): Promise<void> { ... }
  public async delPattern(pattern: string): Promise<void> { ... }
  // Sorted set operations for leaderboards
  public async zIncrBy(key: string, increment: number, member: string): Promise<number> { ... }
  public async zRevRangeWithScores(key: string, start: number, stop: number): Promise<...> { ... }
}
```

**Key Design Decisions:**
- **Singleton pattern**: One Redis connection shared across the application.
- **Graceful degradation**: All methods return safe defaults (null, empty array, false) on failure.
- **Lazy connection**: Connects on first `getInstance()` call, doesn't block startup.
- **Sorted sets**: Used for leaderboard rankings or any scoring system.

### Cache Key Naming

```
users:counts
items:list:{queryJSON}
items:detail:{id}
items:metadata:{type}:{query}
```

### Cache Invalidation

Invalidation is triggered after mutations:

```typescript
// After creating an item:
void Promise.all([
  invalidate.itemList(),
  invalidate.metadataSuggestions(),
]);
```

Note: `void` prefix means these are fire-and-forget — cache invalidation failure doesn't fail the request.

---

## 18. File Uploads & Storage

### Upload Flow

```mermaid
graph TD
    A[Client sends multipart/form-data] --> B[multer middleware: memoryStorage]
    B --> C[Controller receives Express.Multer.File]
    C --> D[Service: compressImage with Sharp]
    D --> E[Service: upload to storage provider]
    E --> F[Service: return public URL]
    F --> G[Controller: return file metadata in response]
```

### Implementation

- **multer** with `memoryStorage()` — files are buffered in memory (10mb limit).
- **Sharp** compression before upload (JPEG quality 75, PNG compression level 9, WebP quality 75).
- Storage provider upload with `cacheControl: "31536000"` (1 year).
- **Public URLs** returned for the uploaded files.

### Storage Abstraction

The `MediaService` methods (`uploadFile`, `replaceFile`, `deleteFile`, `listFiles`) should be rewritten to use your chosen storage provider. The interface (`UploadFileResult`, `MediaFileView`, etc.) stays the same.

---

## 19. Analytics & Notifications

### Analytics Integration

```typescript
// Track user actions
trackEvent("Item Created", userId, { itemId: item.id });

// Identify user properties
identifyUser(userId, { $email: email, $name: name });
```

- Events are tracked fire-and-forget (async, non-blocking).
- Event names are human-readable: `"User Signed Up"`, `"Item Created"`.
- `event-name.ts` maps HTTP method + path to event names.

### Slack Notifications

```typescript
// User signup notification
slackNotifier.notifyUserSignup({ userId, email, name });

// Error notification
slackNotifier.notifyError({ error, context, ... });
```

- Uses Slack incoming webhooks (simple POST request).
- 5-second timeout with abort controller.
- Failures are logged but don't affect the request.

---

## 20. API Design & Route Organization

### Route Mounting Structure

```
/auth                          → authRouter (OAuth, session management)
/api/v1/auth                   → authRouter (alias)
/api/v1/users                  → usersRouter
/api/v1/items                  → itemsRouter (admin CRUD)
/api/v1/user/items             → userItemsRouter (user-facing)
/api/v1/feedback               → feedbackRouter
/api/v1/support                → supportRouter
/api/v1/verification           → verificationRouter
/api/v1/activity               → activityRouter
/api/v1/leaderboard            → leaderboardRouter
```

### Route Naming Conventions

- **Plural nouns** for collections: `/users`, `/items`
- **Kebab-case** for multi-word resources: `/daily-item`, `/custom-module`
- **Nested under user context**: `/user/items`, `/user/settings`
- **Admin sub-routes**: `/users/counts`, `/items/admin`
- **Action sub-routes**: `/bulk-delete`, `/bulk-upload`

### HTTP Method Conventions

| Method | Usage |
|---|---|
| `GET` | Read operations (list, get by ID) |
| `POST` | Create operations, bulk operations, toggle actions |
| `PUT` | Full update (not commonly used) |
| `PATCH` | Partial update (status changes, profile updates) |
| `DELETE` | Remove operations (single and bulk) |

---

## 21. Testing Strategy

### Test Structure

```
tests/
├── unit/                          # Pure function tests
│   ├── auth.schemas.unit.test.ts
│   ├── cache.middleware.unit.test.ts
│   ├── items.schemas.unit.test.ts
│   ├── items.service.unit.test.ts
│   ├── users.schemas.unit.test.ts
│   ├── users.service.unit.test.ts
│   ├── verification.schemas.unit.test.ts
│   └── verification.service.unit.test.ts
├── integration/                   # Route-level tests
│   ├── auth.routes.integration.test.ts
│   ├── cache.routes.integration.test.ts
│   ├── items.routes.integration.test.ts
│   ├── users.routes.integration.test.ts
│   └── verification.routes.integration.test.ts
└── e2e/                           # Full API endpoint tests
    └── api.routes.e2e.test.ts
```

### Test Naming Convention

```
{module}.{target}.unit.test.ts       # e.g., items.schemas.unit.test.ts
{module}.routes.integration.test.ts  # e.g., items.routes.integration.test.ts
```

### Unit Tests

- Test Zod schemas with valid/invalid inputs.
- Test services with mocked repositories.
- Use `vi.mock()` and `vi.spyOn()` for mocking.

### Integration Tests

- Test the full route middleware chain (validation → auth → controller → service).
- Use mock `req`/`res` objects (not Supertest).
- Mock service dependencies with `vi.spyOn()`.

### Test Commands

```bash
pnpm test              # Run all tests
pnpm test:unit         # Unit tests only
pnpm test:integration  # Integration tests only
pnpm test:e2e          # E2E tests only
pnpm test:watch        # Watch mode
```

---

## 22. Docker & Deployment

### Dockerfile (Multi-stage Build)

```dockerfile
# Build stage
FROM node:20-alpine AS builder
WORKDIR /app
RUN npm install -g pnpm@10.30.3
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm run build        # tsc compilation

# Production stage
FROM node:20-alpine AS production
WORKDIR /app
RUN npm install -g pnpm@10.30.3
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile --prod
COPY --from=builder /app/dist ./dist
EXPOSE 8000
CMD ["node", "dist/src/server.js"]
```

**Key decisions:**
- Multi-stage build to keep production image small.
- `--frozen-lockfile` for reproducible builds.
- `--prod` in production stage to skip devDependencies.
- Alpine-based image for minimal size.

### Docker Compose (Local)

```yaml
services:
  backend:
    build: { context: ../BACKEND, dockerfile: Dockerfile }
    ports: ["8000:8000"]
    env_file: [../BACKEND/.env]
    depends_on: { redis: { condition: service_healthy } }
  redis:
    image: redis:7-alpine
    ports: ["6379:6379"]
    healthcheck: { test: ["CMD", "redis-cli", "ping"] }
```

### PM2 Configuration (Production)

```javascript
module.exports = {
  apps: [{
    name: "backend",
    script: "./dist/src/server.js",
    instances: "max",          // Cluster mode
    exec_mode: "cluster",
    max_memory_restart: "512M",
    kill_timeout: 10000,
    listen_timeout: 8000,
  }],
};
```

---

## 23. CI/CD Pipeline

### GitHub Actions Workflow

Two deployment targets:

| Branch | Environment | Domain |
|---|---|---|
| `main` | Production | `api.yourdomain.com` |
| `staging` | Staging | `api-staging.yourdomain.com` |

### Deployment Steps (per environment)

1. **Write SSH key** from GitHub secrets.
2. **Write .env** from GitHub secrets.
3. **Clone repo** on EC2 (if not exists).
4. **Copy .env** to EC2.
5. **Pull latest code** and checkout the correct branch.
6. **Build and deploy** with `docker compose up --build -d`.
7. **Prune old Docker images**.
8. **Verify health** by hitting `/health` endpoint (3 retries).
9. **Cleanup** SSH key and .env file (always runs).

### Frontend Deployment

- Build React app with Vite.
- Sync to S3 with appropriate cache headers.
- Invalidate CloudFront distribution.

---

## 24. Coding Conventions

### Naming Conventions

| Element | Convention | Examples |
|---|---|---|
| **Files** | `kebab-case` | `auth.controller.ts`, `items.schemas.ts` |
| **Classes** | `PascalCase` | `AuthService`, `ItemsRepository` |
| **Singleton exports** | `camelCase` | `authService`, `itemsRepository` |
| **Interfaces** | `PascalCase` | `OAuthStartInput`, `ItemView` |
| **Types** | `PascalCase` | `CreateItemBody`, `ListItemsQuery` |
| **Functions** | `camelCase` | `parseCreateItemBody`, `sendSuccess` |
| **Constants** | `camelCase` for objects, `SCREAMING_SNAKE_CASE` for env | `CacheKeys`, `TTL`, `DATABASE_URL` |
| **Variables** | `camelCase` | `normalizedEmail`, `sessionToken` |
| **DB tables** | `snake_case` | `auth_profile`, `items` |
| **DB columns** | `snake_case` | `user_id`, `created_at` |
| **Route paths** | `kebab-case` or `camelCase` | `/daily-item`, `/bulkDelete` |
| **Error codes** | `SCREAMING_SNAKE_CASE` | `VALIDATION_ERROR`, `ITEM_NOT_FOUND` |
| **Log events** | `snake_case` | `request_started`, `oauth_user_start` |
| **Analytics events** | `Title Case` | `"User Signed Up"`, `"Item Created"` |
| **Zod schemas** | `camelCase` with `Schema` suffix | `createItemBodySchema`, `listItemsQuerySchema` |
| **Parse functions** | `parse` + PascalCase | `parseCreateItemBody`, `parseIdParam` |

### TypeScript Conventions

- **Strict mode** enabled with additional strictness:
  - `noUncheckedIndexedAccess: true`
  - `exactOptionalPropertyTypes: true`
  - `noImplicitReturns: true`
  - `noFallthroughCasesInSwitch: true`
- **ESM modules** (`"type": "module"` in package.json).
- **`.js` extensions** in all imports (required for ESM).
- **`NodeNext` module resolution**.

### Code Style

- **No comments** in code (comments are not added unless requested).
- **2-space indentation** (standard).
- **Single quotes** for strings.
- **Trailing commas** in multi-line structures.
- **Explicit return types** on public methods (where helpful for documentation).
- **`async/await`** preferred over raw Promises.
- **`void` prefix** for fire-and-forget promises.
- **`Promise.all`** for concurrent independent operations.

### Import Order

```typescript
// 1. Node built-ins
import crypto from "node:crypto";
import path from "node:path";

// 2. Third-party packages
import { Router } from "express";
import { z } from "zod";

// 3. Internal config
import { env } from "../../config/env.js";

// 4. Internal lib
import { AppError } from "../../lib/AppError.js";
import { createLogger } from "../../lib/logger.js";

// 5. Internal modules (cross-module)
import { authService } from "../auth/auth.service.js";

// 6. Local module
import { itemsRepository } from "./items.repository.js";
import type { ItemType } from "./items.schemas.js";
```

---

## 25. Reusable Design Patterns

### 1. Repository Pattern

Every database-accessing module has a dedicated repository class. The repository:
- Is a class with a singleton export.
- Contains all database queries for that domain.
- Accepts typed input parameters.
- Returns typed results.
- Uses Drizzle ORM's query builder.

### 2. Service Pattern

Services orchestrate business logic between controllers and repositories:
- Handle authentication resolution.
- Execute business rules.
- Call repositories for data access.
- Trigger side effects (analytics, cache invalidation).
- Throw `AppError` for error conditions.

### 3. Singleton Pattern

Used for:
- `RedisManager.getInstance()` — One Redis connection.
- Module exports: `export const authService = new AuthService()`.

### 4. Factory Pattern

Used for:
- `createLogger(scope)` — Creates scoped Winston child loggers.
- `cacheRoute(keyFn, ttl)` — Creates caching middleware.
- `validateRequest(options)` — Creates validation middleware.

### 5. Adapter Pattern

Storage services act as adapters between the application and the storage provider. The interface (`uploadFile`, `deleteFile`, etc.) can be reimplemented for any storage backend.

### 6. Strategy Pattern

The `cacheRoute` middleware accepts a `keyFn` parameter, allowing different caching strategies per route:

```typescript
cacheRoute((req) => CacheKeys.itemList(req.query), TTL.MEDIUM)
cacheRoute((req) => CacheKeys.itemDetail(String(req.params.id)), TTL.LONG)
```

### 7. Middleware Chain Pattern

Routes compose behavior through middleware chains:

```typescript
itemsRouter.use(asyncHandler(requireAdmin));  // All routes require admin
itemsRouter.get("/",
  cacheRoute(keyFn, TTL.MEDIUM),                  // Cache
  asyncHandler((req, res) => controller.list(req, res))  // Handler
);
```

---

## 26. Dependencies Reference

### Framework

| Package | Version | Purpose |
|---|---|---|
| `express` | ^5.2.1 | HTTP server framework |
| `@types/express` | ^5.0.6 | TypeScript types for Express |
| `cors` | ^2.8.6 | CORS middleware |
| `helmet` | ^8.1.0 | Security headers |
| `multer` | ^2.1.1 | Multipart form/file upload handling |

### Database

| Package | Version | Purpose |
|---|---|---|
| `drizzle-orm` | ^0.45.1 | Type-safe PostgreSQL ORM |
| `pg` | ^8.19.0 | PostgreSQL client (node-postgres) |
| `drizzle-kit` | ^0.31.9 | Migration generation and management |

### Validation

| Package | Version | Purpose |
|---|---|---|
| `zod` | ^4.3.6 | Runtime schema validation + TypeScript type inference |

### Caching

| Package | Version | Purpose |
|---|---|---|
| `redis` | ^5.11.0 | Redis client for caching and sorted sets |

### Logging

| Package | Version | Purpose |
|---|---|---|
| `winston` | ^3.19.0 | Structured logging framework |
| `winston-daily-rotate-file` | ^5.0.0 | Log file rotation |

### Image Processing

| Package | Version | Purpose |
|---|---|---|
| `sharp` | ^0.34.5 | Image compression and transformation |
| `fflate` | ^0.8.3 | Fast compression/decompression |

### Analytics

| Package | Version | Purpose |
|---|---|---|
| `mixpanel` | ^0.20.0 | User behavior analytics |

### AI

| Package | Version | Purpose |
|---|---|---|
| `@google/genai` | ^1.43.0 | Google Gemini API (or equivalent) |

### Utilities

| Package | Version | Purpose |
|---|---|---|
| `dotenv` | ^17.3.1 | Environment variable loading |

### Development

| Package | Version | Purpose |
|---|---|---|
| `typescript` | ~5.4.5 | TypeScript compiler |
| `tsx` | ^4.21.0 | TypeScript execution (dev, scripts) |
| `@types/node` | ^25.3.3 | Node.js type definitions |
| `@types/cors` | ^2.8.19 | CORS type definitions |
| `@types/mixpanel` | ^2.14.9 | Mixpanel type definitions |
| `@types/multer` | ^2.1.0 | Multer type definitions |
| `@types/pg` | ^8.18.0 | PostgreSQL client type definitions |

### Testing

| Package | Version | Purpose |
|---|---|---|
| `vitest` | ^4.0.18 | Test runner (unit, integration, e2e) |

---

## 27. Environment Variables Reference

### Application

| Variable | Type | Default | Required | Description |
|---|---|---|---|---|
| `NODE_ENV` | `development\|test\|production` | `development` | No | Application environment |
| `PORT` | number | `8000` | No | HTTP server port |
| `CORS_ORIGINS` | comma-separated URLs | `http://localhost:3000,http://localhost:5173` | No | Allowed CORS origins |
| `SERVICE_NAME` | string | `backend` | No | Service identifier for logs |

### Database

| Variable | Type | Default | Required | Description |
|---|---|---|---|---|
| `DATABASE_URL` | PostgreSQL URL | — | **Yes** | PostgreSQL connection string |

### Authentication

| Variable | Type | Default | Required | Description |
|---|---|---|---|---|
| `FRONTEND_URL` | URL | `http://localhost:3000` | No | Frontend URL for OAuth redirects |
| `AUTH_COOKIE_NAME` | string | `app_auth_token` | No | Name of the session cookie |
| `AUTH_SESSION_TTL_HOURS` | number | `168` (7 days) | No | Session token time-to-live |

### Twilio (OTP Verification)

| Variable | Type | Default | Required | Description |
|---|---|---|---|---|
| `TWILIO_ACCOUNT_SID` | string | — | No | Twilio account SID |
| `TWILIO_AUTH_TOKEN` | string | — | No | Twilio auth token |
| `TWILIO_VERIFY_SERVICE_SID` | string | — | No | Twilio Verify service SID |
| `TWILIO_VERIFY_CHANNEL` | `sms\|call` | `sms` | No | OTP delivery channel |
| `TWILIO_DEFAULT_COUNTRY_CODE` | string | `+91` | No | Default country code for phone numbers |
| `MOBILE_OTP_VERIFICATION_TTL_MINUTES` | number | `30` | No | OTP validity period |

### AI

| Variable | Type | Default | Required | Description |
|---|---|---|---|---|
| `GEMINI_API_KEY` | string | — | No | Google Gemini API key |
| `GEMINI_IMAGE_MODEL` | string | `gemini-3.1-flash-image-preview` | No | Gemini model for image processing |

### Redis

| Variable | Type | Default | Required | Description |
|---|---|---|---|---|
| `REDIS_URL` | Redis URL | `redis://localhost:6379` | No | Redis connection string |

### Observability

| Variable | Type | Default | Required | Description |
|---|---|---|---|---|
| `LOG_LEVEL` | `debug\|info\|warn\|error` | `info` | No | Minimum log level |
| `SLACK_WEBHOOK_URL` | URL | — | No | Slack webhook for operational alerts |
| `MIXPANEL_TOKEN` | string | — | No | Mixpanel project token |

---

## 28. Things Every Future Backend Should Preserve

This is a checklist for new projects. Every item should be present unless explicitly decided otherwise.

### Architecture

- [ ] **Feature-based module organization** — Each domain is a self-contained folder with controller, service, repository, routes, schemas, types.
- [ ] **Strict layered architecture** — Controllers never access the database. Repositories never contain business logic.
- [ ] **Singleton service/repository exports** — `export const xService = new XService()`.
- [ ] **Centralized error handling** — `AppError` class + global `errorMiddleware`.
- [ ] **Centralized response formatting** — `sendSuccess` and `sendError` helpers.
- [ ] **Async handler wrapper** — `asyncHandler` for all async route handlers.
- [ ] **Config validation at startup** — Zod schema for env vars, crash on invalid config.

### Database

- [ ] **Drizzle ORM** — Type-safe queries, schema definitions.
- [ ] **Single schema file** — All tables and relations in one `schema.ts`.
- [ ] **Repository pattern** — Dedicated repository class per module.
- [ ] **Migration strategy** — `drizzle-kit generate` + `drizzle-kit migrate`.
- [ ] **Connection pooling** — Configured pool with max connections, timeouts, SSL.
- [ ] **Proper indexes** — Every foreign key and frequently queried column has an index.

### Validation

- [ ] **Zod schemas** — Runtime validation with TypeScript type inference.
- [ ] **`.strict()` on all schemas** — Reject unknown properties.
- [ ] **Parse functions** — `parse*()` functions that throw `AppError` on failure.
- [ ] **Two-phase validation** — Middleware-level and controller-level.

### Authentication

- [ ] **Session-based auth** — Database-stored sessions with token in cookie/header.
- [ ] **Session lifecycle** — Create, touch, revoke, expiration.
- [ ] **Role-based access** — Admin middleware checks both auth + authorization.
- [ ] **Auth resolution in services** — Services call `authService.resolveCurrentSession(req)`.

### Caching

- [ ] **Redis caching** — Route-level response caching.
- [ ] **Centralized cache keys** — `CacheKeys` object.
- [ ] **TTL tiers** — SHORT, MEDIUM, LONG, EXTENDED.
- [ ] **Invalidation helpers** — `invalidate` object called after mutations.
- [ ] **Graceful degradation** — Redis failure doesn't crash the app.

### Observability

- [ ] **Structured logging** — Winston with JSON format.
- [ ] **Request ID tracking** — UUID per request, included in all log entries.
- [ ] **Request timing** — Duration logged for every request.
- [ ] **Error categorization** — Operational vs. programming errors.
- [ ] **Daily log rotation** — Automatic file rotation with retention.
- [ ] **Analytics integration** — Mixpanel or equivalent for user behavior tracking.

### Error Handling

- [ ] **Typed error class** — `AppError` with statusCode, code, message, details.
- [ ] **Error codes** — `SCREAMING_SNAKE_CASE` convention.
- [ ] **Global error middleware** — Catches all errors, formats consistent responses.
- [ ] **Unhandled rejection/exception handlers** — Process-level error handling.
- [ ] **Graceful shutdown** — SIGINT/SIGTERM handlers, close DB pool.

### Testing

- [ ] **Three test tiers** — Unit, integration, e2e.
- [ ] **Schema tests** — Validate Zod schemas with valid/invalid inputs.
- [ ] **Service tests** — Test business logic with mocked dependencies.
- [ ] **Integration tests** — Test route middleware chains.
- [ ] **Test naming convention** — `{module}.{target}.unit.test.ts`.

### Deployment

- [ ] **Multi-stage Docker build** — Small production image.
- [ ] **Docker Compose** — Local development with all services.
- [ ] **PM2 cluster mode** — Production process management.
- [ ] **CI/CD pipeline** — Automated deployment on push.
- [ ] **Health check endpoint** — `/health` for monitoring.
- [ ] **Environment-specific configs** — Separate .env files for local/staging/production.

### Code Quality

- [ ] **Strict TypeScript** — `strict: true` plus additional flags.
- [ ] **ESM modules** — `"type": "module"` with `.js` imports.
- [ ] **No code comments** — Code is self-documenting.
- [ ] **Consistent naming** — Follow the naming conventions table.
- [ ] **Import ordering** — Node built-ins → third-party → config → lib → cross-module → local.

---

## 29. Improvement Recommendations

These improvements should be incorporated into future projects while preserving the overall architecture.

### High Priority

1. **Replace external auth provider with self-hosted OAuth**
   - Use `better-auth` or `passport-google-oauth20`.
   - Store all sessions in PostgreSQL (already done).
   - Remove managed service SDK dependencies.

2. **Replace managed storage with S3-compatible storage**
   - Use AWS S3, Cloudflare R2, or MinIO.
   - Create a storage abstraction layer (`StorageAdapter` interface).
   - Implement `S3StorageAdapter`, `LocalStorageAdapter`.

3. **Add request validation middleware at the router level**
   - Currently, some routes validate at the controller level.
   - Standardize: ALL routes validate at middleware level.
   - Use `validateRequest` consistently.

4. **Add API versioning middleware**
   - Formalize versioning with a middleware that sets `X-API-Version` header.

5. **Add health check that verifies database connectivity**
   - Current `/health` only returns a static response.
   - Add `checkDbConnection()` call (already exists in `database/client.ts`).

### Medium Priority

6. **Implement distributed rate limiting with Redis**
   - Current in-memory rate limiter doesn't work across instances.
   - Use Redis `INCR` + `EXPIRE` for distributed rate limiting.

7. **Add request body sanitization**
   - Sanitize HTML inputs to prevent XSS.
   - Use a library like `DOMPurify` or `sanitize-html`.

8. **Add OpenAPI/Swagger documentation**
   - Generate API docs from Zod schemas.
   - Use `zod-to-openapi` or `@asteasolutions/zod-to-openapi`.

9. **Add structured error tracking (Sentry or equivalent)**
   - Current logging is file-based.
   - Add error aggregation service for production monitoring.

10. **Extract common CRUD patterns**
    - Many modules follow the same list/get/create/update/delete pattern.
    - Create a base CRUD service/repository that modules extend.

### Low Priority

11. **Add database connection pooling metrics**
    - Log pool utilization (active connections, idle connections, waiting requests).
    - Add to health check response.

12. **Add request/response compression**
    - Use `compression` middleware for gzip responses.
    - Especially useful for large JSON payloads.

13. **Add WebSocket support for real-time features**
    - Use `ws` or `socket.io` for real-time updates.

14. **Add job queue for background processing**
    - Use `bullmq` or `agenda` for jobs like email sending, image processing.
    - Separate long-running tasks from request cycle.

15. **Add database seeding automation**
    - Create a single `db:seed` command that runs all seed scripts in order.
    - Add a `db:reset` command for development.

---

## Quick Start for New Projects

```bash
# 1. Initialize project
mkdir my-project && cd my-project
pnpm init
pnpm add express cors helmet dotenv zod drizzle-orm pg redis winston winston-daily-rotate-file
pnpm add -D typescript tsx @types/node @types/express @types/cors vitest drizzle-kit

# 2. Create folder structure
mkdir -p src/{config,database,lib,middleware}
mkdir -p tests/{unit,integration,e2e}
mkdir -p drizzle/seed

# 3. Copy these files from the reference project:
#    - src/config/env.ts
#    - src/config/database.ts (simplify to just export db)
#    - src/database/client.ts
#    - src/database/schema.ts (customize for your domain)
#    - src/lib/AppError.ts
#    - src/lib/api-response.ts
#    - src/lib/async-handler.ts
#    - src/lib/logger.ts
#    - src/lib/redis.ts
#    - src/lib/cache.middleware.ts
#    - src/middleware/error.middleware.ts
#    - src/middleware/validate.middleware.ts
#    - src/middleware/request-logging.middleware.ts
#    - src/middleware/rate-limit.middleware.ts
#    - src/middleware/not-found.middleware.ts
#    - src/server.ts
#    - src/app.ts
#    - src/router.ts
#    - Dockerfile
#    - ecosystem.config.cjs
#    - vitest.config.ts
#    - drizzle.config.ts
#    - tsconfig.json

# 4. Set up Docker PostgreSQL
# Add postgres service to docker-compose.local.yml

# 5. Initialize database
pnpm drizzle-kit push
pnpm db:seed

# 6. Start development
pnpm dev
```

---

*Backend architecture blueprint — generic template for modular Express.js + TypeScript + PostgreSQL services.*
