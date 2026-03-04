import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { prisma } from '@/lib/db';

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

    // Use Prisma transaction
    const result = await prisma.$transaction(async (tx) => {
      // Create booking
      const booking = await tx.booking.create({
        data: {
          user_id: user.id,
          purpose: data.purpose,
          total_cost: data.totalCost || 0,
          status: 'pending',
        },
      });

      // Process each vehicle
      for (const v of data.vehicles) {
        if (!v.vehicle_id || !v.booked_days || !Array.isArray(v.booked_days) || v.booked_days.length === 0) {
          continue;
        }

        // Check if vehicle exists
        const vehicleDb = await tx.vehicle.findUnique({
          where: { id: parseInt(v.vehicle_id) },
          select: {
            id: true,
            daily_rent: true,
            unavailable_dates: true,
          },
        });

        if (!vehicleDb) {
          throw new Error(`Vehicle ID ${v.vehicle_id} does not exist`);
        }

        const days = v.booked_days.length;
        const dailyRent = v.estimatedCost / days;

        // Create booking vehicle record
        await tx.bookingVehicle.create({
          data: {
            booking_id: booking.id,
            vehicle_id: parseInt(v.vehicle_id),
            daily_rent: dailyRent,
            booked_days: v.booked_days,
            total_days: days,
            total_price: v.estimatedCost,
          },
        });

        // Update vehicle unavailable_dates
        const currentUnavailable = Array.isArray(vehicleDb.unavailable_dates)
          ? vehicleDb.unavailable_dates
          : (vehicleDb.unavailable_dates ? JSON.parse(vehicleDb.unavailable_dates) : []);

        // Merge new booked days with existing unavailable dates
        const newUnavailable = Array.from(new Set([...currentUnavailable, ...v.booked_days])).sort();

        // Update vehicle with merged unavailable dates
        await tx.vehicle.update({
          where: { id: parseInt(v.vehicle_id) },
          data: {
            unavailable_dates: newUnavailable,
          },
        });
      }

      return booking;
    });

    return NextResponse.json({
      success: true,
      booking_id: result.id,
    });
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
