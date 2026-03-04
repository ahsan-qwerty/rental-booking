import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function POST(request) {
    try {
        const data = await request.json();

        if (!data.vehicle_id || !data.start || !data.end) {
            return NextResponse.json(
                { error: 'Missing fields' },
                { status: 400 }
            );
        }

        const vehicle_id = data.vehicle_id;
        const startDate = new Date(data.start);
        const endDate = new Date(data.end);
        endDate.setDate(endDate.getDate() + 1); // include last date

        // Get vehicle info
        const vehicles = await query(
            "SELECT name, daily_rent, late_charges, unavailable_dates FROM vehicles WHERE id=? AND status='active'",
            [vehicle_id]
        );

        if (vehicles.length === 0) {
            return NextResponse.json(
                { error: 'Vehicle not found' },
                { status: 404 }
            );
        }

        const v = vehicles[0];
        const unavailable = v.unavailable_dates ? JSON.parse(v.unavailable_dates) : [];
        const dailyRate = parseInt(v.daily_rent) || 0;
        const late_charges = parseInt(v.late_charges) || 0;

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
            vehicle: v.name,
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
