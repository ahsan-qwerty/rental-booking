import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { query, getPool } from '@/lib/db';

export async function POST(request) {
    try {
        // Require authentication
        const user = await requireAuth();

        const data = await request.json();

        if (!data) {
            return NextResponse.json(
                { error: 'Invalid JSON payload' },
                { status: 400 }
            );
        }

        // Validate
        if (!data.purpose || !data.vehicles || !Array.isArray(data.vehicles)) {
            return NextResponse.json(
                { error: 'Purpose and vehicles are required' },
                { status: 400 }
            );
        }

        const pool = getPool();
        const connection = await pool.getConnection();

        try {
            await connection.beginTransaction();

            // Store booking
            const [bookingResult] = await connection.execute(
                'INSERT INTO booking (user_id, purpose, total_cost, status, created_at) VALUES (?, ?, ?, ?, NOW())',
                [user.id, data.purpose, data.totalCost || 0, 'PENDING']
            );

            const bookingId = bookingResult.insertId;

            // Store vehicles
            for (const v of data.vehicles) {
                if (!v.vehicle_id || !v.booked_days || !Array.isArray(v.booked_days) || v.booked_days.length === 0) {
                    continue;
                }

                // Check if vehicle exists
                const [vehicleCheck] = await connection.execute(
                    'SELECT id, daily_rent, unavailable_dates FROM vehicles WHERE id = ? LIMIT 1',
                    [v.vehicle_id]
                );

                if (vehicleCheck.length === 0) {
                    throw new Error(`Vehicle ID ${v.vehicle_id} does not exist`);
                }

                const vehicleDb = vehicleCheck[0];
                const days = v.booked_days.length;
                const dailyRent = v.estimatedCost / days;

                // Insert booking vehicle record
                await connection.execute(
                    'INSERT INTO booking_vehicles (booking_id, vehicle_id, daily_rent, booked_days, total_days, total_price) VALUES (?, ?, ?, ?, ?, ?)',
                    [bookingId, v.vehicle_id, dailyRent, JSON.stringify(v.booked_days), days, v.estimatedCost]
                );

                // Update vehicle unavailable_dates
                const currentUnavailable = vehicleDb.unavailable_dates
                    ? JSON.parse(vehicleDb.unavailable_dates)
                    : [];

                // Merge new booked days with existing unavailable dates
                const newUnavailable = Array.from(new Set([...currentUnavailable, ...v.booked_days])).sort();

                // Update vehicle with merged unavailable dates
                await connection.execute(
                    'UPDATE vehicles SET unavailable_dates = ? WHERE id = ?',
                    [JSON.stringify(newUnavailable), v.vehicle_id]
                );
            }

            await connection.commit();

            return NextResponse.json({
                success: true,
                booking_id: bookingId,
            });
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    } catch (error) {
        console.error('Store booking error:', error);

        if (error.message === 'Unauthorized') {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        return NextResponse.json(
            { error: error.message || 'Internal server error' },
            { status: 500 }
        );
    }
}
