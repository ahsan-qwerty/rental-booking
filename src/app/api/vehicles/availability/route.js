import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function POST(request) {
  try {
    const data = await request.json();

    if (!data.vehicle_id || !data.start || !data.end) {
      return NextResponse.json(
        { error: 'Missing fields' },
        { status: 400 }
      );
    }

    const vehicle_id = parseInt(data.vehicle_id);
    const startDate = new Date(data.start);
    const endDate = new Date(data.end);
    endDate.setDate(endDate.getDate() + 1); // include last date

    // Get vehicle info
    const vehicle = await prisma.vehicle.findFirst({
      where: {
        id: vehicle_id,
        status: 'active',
      },
      select: {
        name: true,
        daily_rent: true,
        late_charges: true,
        unavailable_dates: true,
      },
    });

    if (!vehicle) {
      return NextResponse.json(
        { error: 'Vehicle not found' },
        { status: 404 }
      );
    }

    const unavailable = Array.isArray(vehicle.unavailable_dates) 
      ? vehicle.unavailable_dates 
      : (vehicle.unavailable_dates ? JSON.parse(vehicle.unavailable_dates) : []);
    const dailyRate = parseInt(vehicle.daily_rent) || 0;
    const late_charges = parseInt(vehicle.late_charges) || 0;

    const summary = [];
    let availableDays = 0;
    let totalCost = 0;
    const current = new Date(startDate);

    while (current < endDate) {
      const dateStr = current.toISOString().split('T')[0];
      const isAvailable = !unavailable.includes(dateStr);

      summary.push({
        date: dateStr,
        available: isAvailable,
        cost: isAvailable ? dailyRate : 0,
      });

      if (isAvailable) {
        availableDays++;
        totalCost += dailyRate;
      }

      current.setDate(current.getDate() + 1);
    }

    return NextResponse.json({
      vehicle: vehicle.name,
      daily_rent: dailyRate,
      late_charges: late_charges,
      days: summary,
      total_available_days: availableDays,
      total_cost: totalCost,
      unavailable_dates: unavailable,
    });
  } catch (error) {
    console.error('Availability error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
