import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { query } from '@/lib/db';

export async function POST(request) {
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

    const data = await request.json();

    if (!data || !data.status) {
      return NextResponse.json(
        { error: 'Status is required in request body' },
        { status: 400 }
      );
    }

    const status = (data.status || '').trim();

    // Validate status value
    const allowedStatuses = ['reviewed', 'approved', 'rejected', 'admin_reviewed'];
    if (!allowedStatuses.includes(status.toLowerCase())) {
      return NextResponse.json(
        { error: `Invalid status. Must be one of: ${allowedStatuses.join(', ')}` },
        { status: 400 }
      );
    }

    // Check if booking exists
    const bookings = await query(
      'SELECT id FROM booking WHERE id = ? LIMIT 1',
      [booking_id]
    );

    if (bookings.length === 0) {
      return NextResponse.json(
        { error: 'Booking not found' },
        { status: 404 }
      );
    }

    // Update booking status
    await query(
      'UPDATE booking SET status = ? WHERE id = ?',
      [status, booking_id]
    );

    // Fetch updated booking
    const updatedBookings = await query(
      'SELECT id, user_id, purpose, total_cost, status, created_at FROM booking WHERE id = ? LIMIT 1',
      [booking_id]
    );

    return NextResponse.json(updatedBookings[0]);
  } catch (error) {
    console.error('Admin booking status error:', error);
    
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
