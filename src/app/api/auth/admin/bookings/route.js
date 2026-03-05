import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function GET() {
  try {
    // Require admin authentication
    await requireAdmin();

    // Fetch all bookings with user and vehicles
    const bookings = await prisma.booking.findMany({
      orderBy: {
        created_at: 'desc',
      },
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

    // Format response to match PHP backend structure
    const formattedBookings = bookings.map((booking) => ({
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
        type: bv.vehicle.type,
        vehicle_daily_rent: bv.vehicle.daily_rent,
        late_charges: bv.vehicle.late_charges,
        vehicle_status: bv.vehicle.status,
        unavailable_dates: Array.isArray(bv.vehicle.unavailable_dates)
          ? bv.vehicle.unavailable_dates
          : (bv.vehicle.unavailable_dates ? JSON.parse(bv.vehicle.unavailable_dates) : []),
      })),
    }));

    return NextResponse.json(formattedBookings);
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
