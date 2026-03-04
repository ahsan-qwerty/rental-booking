import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function POST(request) {
  try {
    // Require admin authentication
    await requireAdmin();

    const { searchParams } = new URL(request.url);
    const booking_id = parseInt(searchParams.get('id'));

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

    const status = (data.status || '').trim().toLowerCase();

    // Validate status value (Prisma enum uses lowercase)
    const allowedStatuses = ['reviewed', 'approved', 'rejected', 'admin_reviewed', 'submitted', 'pending'];
    if (!allowedStatuses.includes(status)) {
      return NextResponse.json(
        { error: `Invalid status. Must be one of: ${allowedStatuses.join(', ')}` },
        { status: 400 }
      );
    }

    // Check if booking exists and update status
    const booking = await prisma.booking.update({
      where: { id: booking_id },
      data: { status: status },
      select: {
        id: true,
        user_id: true,
        purpose: true,
        total_cost: true,
        status: true,
        created_at: true,
      },
    });

    return NextResponse.json(booking);
  } catch (error) {
    console.error('Admin booking status error:', error);

    if (error.code === 'P2025') {
      return NextResponse.json(
        { error: 'Booking not found' },
        { status: 404 }
      );
    }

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
