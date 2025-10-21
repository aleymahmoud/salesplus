# SalesPlus - Furniture Sales Management System

A comprehensive Next.js application for managing furniture sales, quotations, orders, and warehouse operations.

## Features

- **User Management**: Role-based access control (Admin, Sales, Warehouse)
- **Client Management**: Track customers with contact details and addresses
- **Vendor Management**: Manage supplier information
- **Product Catalog**: Categories, subcategories, and detailed product specifications
- **Quotation System**: Create and manage sales quotations
- **Order Management**: Convert quotes to orders and track delivery status
- **Warehouse View**: Monitor pending deliveries

## Tech Stack

- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **Styling**: TailwindCSS
- **Database**: MySQL
- **ORM**: Prisma
- **Authentication**: NextAuth.js
- **Forms**: react-hook-form + zod
- **Icons**: lucide-react

## Getting Started

### Prerequisites

- Node.js 18+ installed
- MySQL database running

### Installation

1. Clone the repository
2. Install dependencies:
```bash
npm install
```

3. Set up your environment variables:
   - Copy `.env.example` to `.env`
   - Update `DATABASE_URL` with your MySQL connection string
   - Generate a `NEXTAUTH_SECRET`: `openssl rand -base64 32`

4. Set up the database:
```bash
# Generate Prisma Client
npx prisma generate

# Run migrations
npx prisma migrate dev --name init

# (Optional) Seed the database
npx prisma db seed
```

5. Run the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Database Schema

The application uses the following main entities:

- **Users**: Authentication and role management
- **Clients**: Customer information with multiple addresses
- **Vendors**: Supplier details
- **Categories/Subcategories**: Product organization
- **Products**: Full product details with attributes (color, dimensions, weight, etc.)
- **Quotes**: Sales quotations with line items
- **Orders**: Sales orders with delivery tracking

## Project Structure

```
salesplus/
├── app/                      # Next.js App Router
│   ├── (auth)/              # Auth pages (login, register)
│   ├── (dashboard)/         # Protected dashboard routes
│   └── api/                 # API routes
├── components/              # Reusable React components
├── lib/                     # Utilities and configurations
├── prisma/                  # Database schema and migrations
└── types/                   # TypeScript type definitions
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint
- `npx prisma studio` - Open Prisma Studio (database GUI)
- `npx prisma migrate dev` - Create and apply migrations

## Environment Variables

Required environment variables in `.env`:

```env
DATABASE_URL="mysql://username:password@localhost:3306/salesplus"
NEXTAUTH_SECRET="your-secret-key"
NEXTAUTH_URL="http://localhost:3000"
```

## Development Workflow

1. Make schema changes in `prisma/schema.prisma`
2. Run `npx prisma migrate dev --name your_migration_name`
3. Prisma Client will be automatically regenerated
4. Use the updated types in your code

## License

MIT
