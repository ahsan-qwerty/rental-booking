import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const user_id = searchParams.get('user_id');

    if (!user_id) {
      return NextResponse.json(
        { error: 'user_id is required' },
        { status: 400 }
      );
    }

    const bookings = await query(
      'SELECT id, user_id, purpose, status, total_cost, created_at FROM booking WHERE user_id = ? ORDER BY created_at DESC',
      [user_id]
    );

    return NextResponse.json({ booking: bookings });
  } catch (error) {
    console.error('Bookings index error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
