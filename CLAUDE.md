# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

SalesPlus is a furniture sales management system built with Next.js 14+ (App Router), TypeScript, Prisma ORM, and NextAuth.js. It manages the full sales lifecycle: clients, vendors, products, quotations, orders, and warehouse operations.

## Development Commands

### Core Development
```bash
npm run dev              # Start dev server with Turbopack
npm run build            # Build for production with Turbopack
npm start                # Start production server
npm run lint             # Run ESLint
```

### Database Operations
```bash
npx prisma generate                          # Generate Prisma Client (after schema changes)
npx prisma migrate dev --name <name>         # Create and apply migration
npx prisma migrate deploy                    # Apply migrations in production
npx prisma db seed                           # Seed database with initial data
npx prisma studio                            # Open Prisma Studio GUI
npx prisma db push                           # Push schema changes without migration (dev only)
```

## Architecture

### Authentication & Session Management

- **Auth Provider**: NextAuth.js with JWT strategy
- **Session Location**: Auth configuration in `lib/auth.ts`, route handler in `app/api/auth/[...nextauth]/route.ts`
- **Type Extensions**: NextAuth types extended in `types/next-auth.d.ts` to include `role` and `id` fields
- **Protected Routes**: Dashboard layout (`app/dashboard/layout.tsx`) checks session via `getServerSession(authOptions)` and redirects unauthenticated users to `/login`
- **API Protection**: All API routes check `getServerSession(authOptions)` and return 401 if unauthorized

### Route Organization

- **Route Groups**:
  - `app/(auth)/` - Unauthenticated pages (login, register)
  - `app/(dashboard)/` - Protected dashboard routes (clients, products, orders, quotes, warehouse)
  - `app/api/` - API routes

- **API Pattern**: RESTful routes under `app/api/[resource]/route.ts` for collections, `app/api/[resource]/[id]/route.ts` for individual items

### Database Access

- **Prisma Instance**: Singleton pattern in `lib/db.ts` with global caching in development to prevent connection exhaustion
- **Import Pattern**: `import { prisma } from '@/lib/db'`
- **Schema Location**: `prisma/schema.prisma`

### Database Schema Key Points

**Core Entities:**
- `User` - Authentication with role-based access (ADMIN, SALES, WAREHOUSE)
- `Client` - Customer records with related addresses (1:many via `ClientAddress`)
- `Vendor` - Supplier information
- `Category` → `Subcategory` → `Product` - Three-level product hierarchy
- `Quote` → `QuoteItem` - Quotations with line items
- `Order` → `OrderItem` - Orders with line items and delivery tracking

**Important Relationships:**
- Quotes can be converted to Orders (1:1, optional: `Quote.order` and `Order.quoteId`)
- Products have multiple images via `ProductImage` with `isPrimary` flag
- Clients have multiple addresses via `ClientAddress` with `isPrimary` and `addressType` (BILLING/SHIPPING/BOTH)
- All money fields use `Decimal` type with `@db.Decimal(10, 2)` precision

**Status Enums:**
- `QuoteStatus`: PENDING, SENT, ACCEPTED, REJECTED, EXPIRED, CONVERTED
- `OrderStatus`: CONFIRMED, PROCESSING, COMPLETED, CANCELLED
- `DeliveryStatus`: PENDING, IN_TRANSIT, DELIVERED, CANCELLED

### Forms & Validation

- **Form Library**: react-hook-form with zod for validation
- **Resolver**: `@hookform/resolvers/zod`

### Styling

- **Framework**: TailwindCSS v4
- **Utility**: `tailwind-merge` for conditional class merging (imported as `cn` from `lib/utils.ts`)

## Development Workflow

1. **Schema Changes**: Edit `prisma/schema.prisma` → run `npx prisma migrate dev --name <descriptive_name>` → Prisma Client auto-regenerates
2. **Type Safety**: Prisma generates types automatically from schema; use Prisma-generated types (e.g., `UserRole` from `@prisma/client`)
3. **API Routes**: Follow existing pattern - check session, validate input, use Prisma for DB operations, return JSON responses
4. **Dashboard Pages**: Server components by default; use `getServerSession()` for user data in layouts

## Environment Variables

Required in `.env`:
```env
DATABASE_URL="mysql://username:password@localhost:3306/salesplus"
NEXTAUTH_SECRET="generated-secret-key"
NEXTAUTH_URL="http://localhost:3000"
```

Generate `NEXTAUTH_SECRET` with: `openssl rand -base64 32`

## Tech Stack Summary

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript 5
- **Database**: MySQL via Prisma 6
- **Auth**: NextAuth.js 4 (credentials provider)
- **UI**: React 19, TailwindCSS 4, lucide-react icons
- **Forms**: react-hook-form + zod
