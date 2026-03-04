import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const booking_id = parseInt(searchParams.get('id'));

    if (!booking_id) {
      return NextResponse.json(
        { error: 'booking id is required' },
        { status: 400 }
      );
    }

    // Fetch booking with vehicles
    const booking = await prisma.booking.findUnique({
      where: { id: booking_id },
      include: {
        vehicles: {
          include: {
            vehicle: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    });

    if (!booking) {
      return NextResponse.json(
        { error: 'Booking not found' },
        { status: 404 }
      );
    }

    // Format vehicles for response
    const vehicles = booking.vehicles.map((bv) => ({
      id: bv.id,
      vehicle_id: bv.vehicle_id,
      vehicle_name: bv.vehicle.name,
      daily_rent: bv.daily_rent,
      booked_days: Array.isArray(bv.booked_days) ? bv.booked_days : JSON.parse(bv.booked_days),
      total_days: bv.total_days,
      total_price: bv.total_price,
    }));

    return NextResponse.json({
      booking: {
        id: booking.id,
        user_id: booking.user_id,
        purpose: booking.purpose,
        total_cost: booking.total_cost,
        status: booking.status,
        created_at: booking.created_at,
      },
      vehicles: vehicles,
    });
  } catch (error) {
    console.error('Show booking error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
