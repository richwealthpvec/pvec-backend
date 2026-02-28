# PVEC Backend

Multi-tenant invoice & receipt management system built on **Hono + Cloudflare Workers + Neon PostgreSQL + Drizzle ORM + Better Auth**.

Workers/staff sign in via Google, belong to organisations, and manage invoices, receipts, payments, and customers for their org's clients.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Runtime | Cloudflare Workers |
| Framework | Hono |
| Database | Neon PostgreSQL |
| ORM | Drizzle ORM |
| Auth | Better Auth (Google OAuth + Organization plugin) |

---

## Project Structure

```
src/
├── index.ts              # Entry point — CORS, auth handler, route mounting
├── types.ts              # Shared AppEnv type (Bindings + Variables)
├── lib/
│   └── auth.ts           # Better Auth config (Google + org plugin)
├── db/
│   ├── index.ts          # createDb() factory
│   └── schema.ts         # All table definitions
├── middleware/
│   ├── auth.ts           # Session guard → sets user, session, db on context
│   └── org.ts            # Org membership guard → sets orgId on context
├── routes/
│   ├── invoices.ts       # Invoice CRUD
│   ├── receipts.ts       # Receipt CRUD
│   ├── payments.ts       # Payment + allocations CRUD
│   └── customers.ts      # Customer CRUD
└── services/
    ├── invoices.ts       # Invoice DB queries
    ├── receipts.ts       # Receipt DB queries
    ├── payments.ts       # Payment DB queries
    └── customers.ts      # Customer DB queries
```

---

## Getting Started

### 1. Install dependencies

```bash
pnpm install
```

### 2. Configure environment variables

Edit `.dev.vars`:

```env
DATABASE_URL="your-neon-connection-string"
BETTER_AUTH_SECRET="random-string-at-least-32-characters"
BETTER_AUTH_URL="http://localhost:8787"
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
```

**Google OAuth setup:**
1. Go to [Google Cloud Console → Credentials](https://console.cloud.google.com/apis/credentials)
2. Create an OAuth 2.0 Client ID (Web application)
3. Add redirect URIs:
   - `http://localhost:8787/api/auth/callback/google` (dev)
   - `https://your-domain.com/api/auth/callback/google` (prod)

### 3. Push database schema

```bash
# Push Better Auth tables
npx @better-auth/cli migrate

# Push application tables
pnpm db:push
```

### 4. Run dev server

```bash
pnpm dev
```

Server starts at `http://localhost:8787`.

---

## Available Scripts

| Script | Command | Description |
|--------|---------|-------------|
| `dev` | `pnpm dev` | Start local dev server (Wrangler) |
| `deploy` | `pnpm deploy` | Deploy to Cloudflare Workers |
| `cf-typegen` | `pnpm cf-typegen` | Regenerate CloudflareBindings types |
| `db:generate` | `pnpm db:generate` | Generate Drizzle migrations |
| `db:migrate` | `pnpm db:migrate` | Run Drizzle migrations |
| `db:push` | `pnpm db:push` | Push schema directly to database |
| `db:studio` | `pnpm db:studio` | Open Drizzle Studio (DB GUI) |

---

## API Routes

### Auth (Better Auth — automatic)

| Method | Path | Description |
|--------|------|-------------|
| GET/POST | `/api/auth/*` | All auth endpoints (login, callback, session, etc.) |

**Google sign-in flow:**
```
GET /api/auth/sign-in/social?provider=google&callbackURL=/dashboard
```

### Organisation-Scoped Routes

All routes below require authentication + org membership.
Prefix: `/api/orgs/:orgId`

#### Invoices

| Method | Path | Description |
|--------|------|-------------|
| GET | `/invoices` | List all invoices |
| GET | `/invoices/:id` | Get invoice with line items |
| POST | `/invoices` | Create invoice |
| PATCH | `/invoices/:id` | Update invoice |
| DELETE | `/invoices/:id` | Soft-delete invoice |

**Create invoice body:**
```json
{
  "invoiceNumber": "INV-001",
  "customerId": "uuid",
  "currency": "GHS",
  "subtotal": "100.00",
  "taxTotal": "15.00",
  "total": "115.00",
  "balance": "115.00",
  "issueDate": "2026-02-27",
  "dueDate": "2026-03-27",
  "notes": "Payment due in 30 days",
  "items": [
    {
      "description": "Consulting services",
      "quantity": "2",
      "unitPrice": "50.00",
      "amount": "100.00"
    }
  ]
}
```

#### Receipts

| Method | Path | Description |
|--------|------|-------------|
| GET | `/receipts` | List all receipts |
| GET | `/receipts/:id` | Get single receipt |
| POST | `/receipts` | Create receipt |

**Create receipt body:**
```json
{
  "receiptNumber": "RCT-001",
  "paymentId": "uuid"
}
```

#### Payments

| Method | Path | Description |
|--------|------|-------------|
| GET | `/payments` | List all payments |
| GET | `/payments/:id` | Get payment with allocations |
| POST | `/payments` | Create payment with allocations |

**Create payment body:**
```json
{
  "amount": "115.00",
  "currency": "GHS",
  "method": "momo",
  "reference": "TXN-12345",
  "paymentDate": "2026-02-27T10:00:00Z",
  "allocations": [
    { "invoiceId": "uuid", "amount": "115.00" }
  ]
}
```

#### Customers

| Method | Path | Description |
|--------|------|-------------|
| GET | `/customers` | List all customers |
| GET | `/customers/:id` | Get single customer |
| POST | `/customers` | Create customer |
| PATCH | `/customers/:id` | Update customer |
| DELETE | `/customers/:id` | Soft-delete customer |

**Create customer body:**
```json
{
  "name": "Kwame Asante",
  "email": "kwame@example.com",
  "phone": "+233201234567",
  "address": "123 Ring Road, Accra",
  "taxId": "GH-TAX-001"
}
```

---

## Database Schema Overview

### Better Auth Managed Tables
- `user` — authenticated users (staff/workers)
- `session` — active sessions
- `account` — OAuth accounts (Google)
- `verification` — email verification tokens
- `organization` — organisations (tenants)
- `member` — org memberships (role-based)
- `invitation` — pending org invitations

### Application Tables
- `customers` — org's external clients
- `invoices` — invoices issued to clients
- `invoice_items` — line items on invoices
- `payments` — payment records
- `payment_allocations` — links payments to invoices (supports partial/split payments)
- `receipts` — proof of payment
- `credit_notes` — refunds/adjustments
- `accounts` — chart of accounts (double-entry)
- `journal_entries` — accounting journal headers
- `journal_lines` — debit/credit lines
- `audit_logs` — action history
- `tax_rates` — org-specific tax rates
- `products` — product/service catalog

---

## Multi-Tenancy Flow

```
1. Admin signs in with Google → user record created
2. Admin creates an organisation → org record created
3. Admin invites workers by email → invitation sent
4. Worker signs in with Google → user record created
5. Worker accepts invitation → becomes org member
6. Worker accesses /api/orgs/:orgId/* → middleware checks membership
7. Worker creates invoices, receipts, payments for the org's clients
```

All data is **scoped by `organizationId`** — workers can only access their own org's data.

---

## Deployment

```bash
# Set production secrets
wrangler secret put DATABASE_URL
wrangler secret put BETTER_AUTH_SECRET
wrangler secret put BETTER_AUTH_URL
wrangler secret put GOOGLE_CLIENT_ID
wrangler secret put GOOGLE_CLIENT_SECRET

# Deploy
pnpm deploy
```
