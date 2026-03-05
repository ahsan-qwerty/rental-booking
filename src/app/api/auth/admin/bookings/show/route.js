import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function GET(request) {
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

    // Fetch booking with user and vehicles
    const booking = await prisma.booking.findUnique({
      where: { id: booking_id },
      include: {
        user: {
          select: {
            id: true,
            full_name: true,
            email: true,
            organization: true,
            designation: true,
            contact_number: true,
            office_address: true,
          },
        },
        vehicles: {
          include: {
            vehicle: {
              select: {
                id: true,
                name: true,
                vehicle_number: true,
                type: true,
                daily_rent: true,
                late_charges: true,
                status: true,
                unavailable_dates: true,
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

    // Format response to match PHP backend structure
    const formattedBooking = {
      id: booking.id,
      user_id: booking.user_id,
      purpose: booking.purpose,
      total_cost: booking.total_cost,
      status: booking.status,
      reviewer_remark: booking.reviewer_remark,
      admin_remark: booking.admin_remark,
      superadmin_remark: booking.superadmin_remark,
      created_at: booking.created_at,
      users: booking.user,
      vehicles: booking.vehicles.map((bv) => ({
        id: bv.id,
        vehicle_id: bv.vehicle_id,
        daily_rent: bv.daily_rent,
        booked_days: Array.isArray(bv.booked_days) ? bv.booked_days : JSON.parse(bv.booked_days),
        total_days: bv.total_days,
        total_price: bv.total_price,
        name: bv.vehicle.name,
        vehicle_number: bv.vehicle.vehicle_number || null,
        type: bv.vehicle.type,
        vehicle_daily_rent: bv.vehicle.daily_rent,
        late_charges: bv.vehicle.late_charges,
        vehicle_status: bv.vehicle.status,
        unavailable_dates: Array.isArray(bv.vehicle.unavailable_dates)
          ? bv.vehicle.unavailable_dates
          : (bv.vehicle.unavailable_dates ? JSON.parse(bv.vehicle.unavailable_dates) : []),
      })),
    };

    return NextResponse.json(formattedBooking);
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
