import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET() {
  try {
    const vehicles = await prisma.vehicle.findMany({
      where: {
        status: 'active',
      },
      select: {
        id: true,
        name: true,
        type: true,
        daily_rent: true,
        late_charges: true,
        unavailable_dates: true,
        status: true,
      },
    });

    return NextResponse.json({
      vehicles: vehicles,
    });
  } catch (error) {
    console.error('Vehicles list error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
