# SalesPlus Setup Guide

## What Has Been Created

A complete Next.js 14 application foundation with:

### 1. Project Structure
- Next.js 14+ with TypeScript
- TailwindCSS for styling
- ESLint configuration
- App Router architecture

### 2. Database Setup
- Prisma ORM configured for MySQL
- Complete database schema with 14 models
- All entities defined with relationships

### 3. Authentication System
- NextAuth.js with credentials provider
- JWT-based sessions
- Role-based access (ADMIN, SALES, WAREHOUSE)
- Protected route middleware

### 4. Core Files Created

**Configuration:**
- `prisma/schema.prisma` - Complete database schema
- `.env` - Environment variables (needs MySQL credentials)
- `.env.example` - Environment template
- `middleware.ts` - Route protection

**Libraries:**
- `lib/db.ts` - Prisma client
- `lib/auth.ts` - NextAuth configuration
- `lib/utils.ts` - Utility functions

**Types:**
- `types/next-auth.d.ts` - NextAuth type extensions

**API:**
- `app/api/auth/[...nextauth]/route.ts` - Authentication endpoints

## Setup Instructions

### Step 1: Install MySQL

Make sure you have MySQL installed and running on your machine.

### Step 2: Configure Database

1. Create a MySQL database:
```sql
CREATE DATABASE salesplus;
```

2. Update `salesplus/.env` with your MySQL credentials:
```env
DATABASE_URL="mysql://your_username:your_password@localhost:3306/salesplus"
```

### Step 3: Initialize Database

```bash
cd salesplus

# Generate Prisma Client
npx prisma generate

# Create database tables
npx prisma migrate dev --name init

# (Optional) Open Prisma Studio to view database
npx prisma studio
```

### Step 4: Generate NextAuth Secret

```bash
# On Mac/Linux:
openssl rand -base64 32

# On Windows (PowerShell):
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Minimum 0 -Maximum 256 }))
```

Update `NEXTAUTH_SECRET` in `salesplus/.env` with the generated value.

### Step 5: Run the Application

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## What Still Needs to Be Built

### Phase 1: API Routes (Backend)
- [ ] `/api/users` - User CRUD operations
- [ ] `/api/clients` - Client management
- [ ] `/api/vendors` - Vendor management
- [ ] `/api/categories` - Category management
- [ ] `/api/subcategories` - Subcategory management
- [ ] `/api/products` - Product catalog
- [ ] `/api/quotes` - Quotation management
- [ ] `/api/orders` - Order management

### Phase 2: Authentication Pages
- [ ] `/login` - Login page
- [ ] `/register` - User registration (admin only)

### Phase 3: Dashboard & Navigation
- [ ] Dashboard layout with sidebar
- [ ] Navigation menu
- [ ] User profile menu
- [ ] Role-based menu items

### Phase 4: Management Pages
- [ ] `/dashboard/users` - User management (admin only)
- [ ] `/dashboard/clients` - Client management
- [ ] `/dashboard/vendors` - Vendor management
- [ ] `/dashboard/products` - Product catalog
  - Categories management
  - Subcategories management
  - Products with full attributes

### Phase 5: Sales Workflow
- [ ] `/dashboard/quotes` - Quote creation and management
- [ ] `/dashboard/orders` - Order management
- [ ] `/dashboard/warehouse` - Warehouse delivery view
- [ ] Quote to order conversion functionality

### Phase 6: UI Components
- [ ] Data tables with sorting/filtering
- [ ] Forms with validation
- [ ] Modals for create/edit operations
- [ ] Loading states
- [ ] Error handling
- [ ] Toast notifications

## Database Schema Overview

### User Management
- **Users** - email, password (hashed), name, role, status

### Client Management
- **Clients** - Basic info (name, email, phone, company, tax ID)
- **ClientAddresses** - Multiple addresses per client

### Product Catalog
- **Vendors** - Supplier information
- **Categories** → **Subcategories** → **Products**
- **Products** - Full details:
  - Pricing (base, current, cost)
  - Physical attributes (color, material, weight)
  - Dimensions (length, width, height)
  - Inventory (stock, reorder level)
  - Images

### Sales Workflow
- **Quotes** - Quotations with line items
  - Status: PENDING → SENT → ACCEPTED/REJECTED → CONVERTED
- **Orders** - Sales orders
  - Status: CONFIRMED → PROCESSING → COMPLETED
  - Delivery: PENDING → IN_TRANSIT → DELIVERED

## Next Development Steps

1. **Create seed data** - Add sample users, products, vendors
2. **Build API routes** - Start with users and authentication
3. **Create login page** - Test authentication
4. **Build dashboard layout** - Navigation and routing
5. **Implement one complete module** - e.g., Product management
6. **Replicate pattern** - Apply to other modules

## Useful Commands

```bash
# Generate Prisma Client after schema changes
npx prisma generate

# Create a new migration
npx prisma migrate dev --name migration_name

# Reset database (WARNING: deletes all data)
npx prisma migrate reset

# Open Prisma Studio (database GUI)
npx prisma studio

# Format Prisma schema
npx prisma format

# Validate schema
npx prisma validate
```

## Environment Variables

All required environment variables are in `.env.example`. Copy and update:

```bash
cp .env.example .env
# Then edit .env with your values
```

## Troubleshooting

**Prisma Client errors:**
```bash
npx prisma generate
```

**Database connection issues:**
- Check MySQL is running
- Verify DATABASE_URL in .env
- Test connection: `npx prisma db pull`

**Authentication not working:**
- Ensure NEXTAUTH_SECRET is set
- Check NEXTAUTH_URL matches your development URL
- Verify middleware.ts is protecting routes

## Project Status

✅ **Foundation Complete:**
- Project structure
- Database schema
- Authentication system
- Protected routes
- Utility functions

⏳ **In Progress:**
- API routes
- UI components
- Management pages

🔜 **Coming Next:**
- Dashboard interface
- Sales workflow
- Reporting features
