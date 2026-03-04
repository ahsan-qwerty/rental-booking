import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { query } from '@/lib/db';

export async function GET() {
  try {
    // Require admin authentication
    await requireAdmin();

    // Fetch all bookings ordered by created_at DESC
    const bookings = await query(
      'SELECT id, user_id, purpose, total_cost, status, created_at FROM booking ORDER BY created_at DESC'
    );

    // For each booking, fetch user and vehicles
    const bookingsWithDetails = await Promise.all(
      bookings.map(async (booking) => {
        // Fetch user information
        const users = await query(
          'SELECT id, full_name, email, organization, designation, contact_number, office_address FROM users WHERE id = ?',
          [booking.user_id]
        );
        booking.users = users[0] || null;

        // Fetch vehicles for this booking
        const vehicles = await query(
          `SELECT 
            bv.id,
            bv.vehicle_id,
            bv.daily_rent,
            bv.booked_days,
            bv.total_days,
            bv.total_price,
            v.name,
            v.type,
            v.daily_rent AS vehicle_daily_rent,
            v.late_charges,
            v.status AS vehicle_status,
            v.unavailable_dates
          FROM booking_vehicles bv
          INNER JOIN vehicles v ON v.id = bv.vehicle_id
          WHERE bv.booking_id = ?`,
          [booking.id]
        );

        // Decode booked_days JSON for each vehicle
        const vehiclesWithParsed = vehicles.map((vehicle) => ({
          ...vehicle,
          booked_days: vehicle.booked_days ? JSON.parse(vehicle.booked_days) : [],
          unavailable_dates: vehicle.unavailable_dates ? JSON.parse(vehicle.unavailable_dates) : [],
        }));

        booking.vehicles = vehiclesWithParsed;
        return booking;
      })
    );

    return NextResponse.json(bookingsWithDetails);
  } catch (error) {
    console.error('Admin bookings error:', error);
    
    if (error.message === 'Unauthorized. Please login as admin.' || error.message.includes('Access denied')) {
      return NextResponse.json(
        { error: error.message },
        { status: 401 }
      );
    }

    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
