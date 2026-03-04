import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { query } from '@/lib/db';

export async function GET(request) {
  try {
    // Require admin authentication
    await requireAdmin();

    const { searchParams } = new URL(request.url);
    const booking_id = searchParams.get('id');

    if (!booking_id) {
      return NextResponse.json(
        { error: 'Booking ID is required' },
        { status: 400 }
      );
    }

    // Fetch booking by ID
    const bookings = await query(
      'SELECT id, user_id, purpose, total_cost, status, created_at FROM booking WHERE id = ? LIMIT 1',
      [booking_id]
    );

    if (bookings.length === 0) {
      return NextResponse.json(
        { error: 'Booking not found' },
        { status: 404 }
      );
    }

    const booking = bookings[0];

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
        v.vehicle_number,
        v.type,
        v.daily_rent AS vehicle_daily_rent,
        v.late_charges,
        v.status AS vehicle_status,
        v.unavailable_dates
      FROM booking_vehicles bv
      INNER JOIN vehicles v ON v.id = bv.vehicle_id
      WHERE bv.booking_id = ?`,
      [booking_id]
    );

    // Decode booked_days JSON for each vehicle
    const vehiclesWithParsed = vehicles.map((vehicle) => ({
      ...vehicle,
      booked_days: vehicle.booked_days ? JSON.parse(vehicle.booked_days) : [],
      unavailable_dates: vehicle.unavailable_dates ? JSON.parse(vehicle.unavailable_dates) : [],
    }));

    booking.vehicles = vehiclesWithParsed;

    return NextResponse.json(booking);
  } catch (error) {
    console.error('Admin booking show error:', error);
    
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
