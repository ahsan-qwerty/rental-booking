# Next.js API Migration Complete

This project has been migrated from using a separate PHP backend to using Next.js API routes.

## What Was Done

### 1. Database Configuration
- Created `src/lib/db.js` with MySQL connection pool
- Uses environment variables for database credentials

### 2. Authentication System
- Created `src/lib/auth.js` with session management using Next.js cookies
- Supports both user and admin authentication
- Password hashing using bcryptjs

### 3. API Routes Created

#### User Authentication
- `/api/auth/login` - User login
- `/api/auth/signup` - User registration
- `/api/auth/me` - Get current user session
- `/api/auth/logout` - User logout

#### Admin Authentication
- `/api/auth/admin/login` - Admin login
- `/api/auth/admin/me` - Get current admin session
- `/api/auth/admin/logout` - Admin logout

#### Vehicles
- `/api/vehicles/list` - List all active vehicles
- `/api/vehicles/availability` - Check vehicle availability for date range

#### Bookings
- `/api/bookings/store` - Create new booking (requires auth)
- `/api/bookings/show` - Get booking details by ID
- `/api/bookings/index` - List bookings for a user

#### Admin Bookings
- `/api/auth/admin/bookings` - List all bookings (requires admin auth)
- `/api/auth/admin/bookings/show` - Get booking details (requires admin auth)
- `/api/auth/admin/bookings/status` - Update booking status (requires admin auth)

### 4. Frontend Updates
- Updated `src/lib/api.js` to use `/api` instead of PHP backend URL
- Updated all frontend files to use new API routes
- Removed hardcoded PHP backend URLs

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

This will install:
- `mysql2` - MySQL database driver
- `bcryptjs` - Password hashing

### 2. Environment Variables
Create a `.env.local` file in the project root:

```env
DB_HOST=localhost
DB_NAME=tdap_bp_cars
DB_USER=root
DB_PASS=
NODE_ENV=development
```

### 3. Database Setup
Make sure your MySQL database is set up with the schema from the `DATA/` folder:
- `users.sql`
- `admins.sql`
- `vehicles (1).sql`
- `booking.sql`
- `booking_vehicles.sql`

### 4. Run the Application
```bash
npm run dev
```

The application will run on `http://localhost:3000` and all API routes will be available at `/api/*`.

## API Endpoint Mapping

| Old PHP Endpoint | New Next.js Endpoint |
|-----------------|---------------------|
| `/api/auth/login.php` | `/api/auth/login` |
| `/api/auth/signup.php` | `/api/auth/signup` |
| `/api/auth/me.php` | `/api/auth/me` |
| `/api/auth/logout.php` | `/api/auth/logout` |
| `/api/auth/admin/login.php` | `/api/auth/admin/login` |
| `/api/auth/admin/me.php` | `/api/auth/admin/me` |
| `/api/auth/admin/logout.php` | `/api/auth/admin/logout` |
| `/api/vehicles/list.php` | `/api/vehicles/list` |
| `/api/vehicles/availability.php` | `/api/vehicles/availability` |
| `/api/bookings/store.php` | `/api/bookings/store` |
| `/api/bookings/show.php` | `/api/bookings/show` |
| `/api/bookings/index.php` | `/api/bookings/index` |
| `/api/auth/admin/bookings.php` | `/api/auth/admin/bookings` |
| `/api/auth/admin/bookings/show.php` | `/api/auth/admin/bookings/show` |
| `/api/auth/admin/bookings/status.php` | `/api/auth/admin/bookings/status` |

## Features

- ✅ Session-based authentication using HTTP-only cookies
- ✅ Password hashing with bcrypt
- ✅ Database connection pooling
- ✅ Transaction support for booking creation
- ✅ Role-based admin access control
- ✅ CORS support (handled by Next.js)
- ✅ Error handling and validation

## Notes

- The PHP backend folder (`tdap-bp-cars-backend/`) is still present but no longer used
- All authentication now uses Next.js cookies instead of PHP sessions
- Database queries use parameterized statements to prevent SQL injection
- The API maintains the same response format as the PHP backend for compatibility
