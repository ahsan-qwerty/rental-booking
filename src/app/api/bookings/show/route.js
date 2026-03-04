import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);
        const booking_id = searchParams.get('id');

        if (!booking_id) {
            return NextResponse.json(
                { error: 'booking id is required' },
                { status: 400 }
            );
        }

        // Fetch main booking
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

        // Fetch vehicles for this booking
        const vehicles = await query(
            `SELECT 
        bv.id,
        bv.vehicle_id,
        v.name AS vehicle_name,
        bv.daily_rent,
        bv.booked_days,
        bv.total_days,
        bv.total_price
      FROM booking_vehicles bv
      INNER JOIN vehicles v ON v.id = bv.vehicle_id
      WHERE bv.booking_id = ?`,
            [booking_id]
        );

        // Decode booked_days JSON
        const vehiclesWithParsedDays = vehicles.map((v) => ({
            ...v,
            booked_days: v.booked_days ? JSON.parse(v.booked_days) : [],
        }));

        return NextResponse.json({
            booking: booking,
            vehicles: vehiclesWithParsedDays,
        });
    } catch (error) {
        console.error('Show booking error:', error);
        return NextResponse.json(
            { error: error.message || 'Internal server error' },
            { status: 500 }
        );
    }
}
