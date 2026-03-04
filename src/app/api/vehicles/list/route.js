import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET() {
    try {
        const vehicles = await query(
            "SELECT id, name, type, daily_rent, late_charges, unavailable_dates, status FROM vehicles WHERE status='active'"
        );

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
