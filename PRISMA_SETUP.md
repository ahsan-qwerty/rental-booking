# Prisma Setup Guide

This project has been migrated from raw MySQL queries to Prisma ORM.

## Installation

1. Install dependencies:
```bash
npm install
```

This will install:
- `@prisma/client` - Prisma Client for database queries
- `prisma` - Prisma CLI (dev dependency)

## Database Configuration

1. Create a `.env.local` file in the project root:

```env
DATABASE_URL="mysql://root:@localhost:3306/tdap_bp_cars"
```

Or if you have a password:
```env
DATABASE_URL="mysql://root:yourpassword@localhost:3306/tdap_bp_cars"
```

## Generate Prisma Client

After installing dependencies, generate the Prisma Client:

```bash
npm run prisma:generate
```

Or:
```bash
npx prisma generate
```

## Database Schema

The Prisma schema is located at `prisma/schema.prisma`. It includes:

- **User** - Application users (applicants)
- **Admin** - Admin users with roles
- **Vehicle** - Available vehicles for rental
- **Booking** - Booking requests
- **BookingVehicle** - Junction table for bookings and vehicles

## Prisma Commands

- `npm run prisma:generate` - Generate Prisma Client
- `npm run prisma:migrate` - Run database migrations (if needed)
- `npm run prisma:studio` - Open Prisma Studio (database GUI)

## Migration from Raw SQL

All API routes have been updated to use Prisma instead of raw SQL queries:

### Before (Raw SQL):
```javascript
const vehicles = await query(
  "SELECT id, name, type, daily_rent FROM vehicles WHERE status='active'"
);
```

### After (Prisma):
```javascript
const vehicles = await prisma.vehicle.findMany({
  where: { status: 'active' },
  select: { id: true, name: true, type: true, daily_rent: true }
});
```

## Benefits

- ✅ Type-safe database queries
- ✅ Automatic query optimization
- ✅ Better error handling
- ✅ Relationship management
- ✅ Transaction support
- ✅ Migration support

## Notes

- The `mysql2` package has been removed from dependencies
- All database queries now use Prisma Client
- The database schema matches your existing MySQL database structure
- Prisma Client is automatically generated during build (`npm run build`)
