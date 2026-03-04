import { NextResponse } from 'next/server';
import { clearAdmin } from '@/lib/auth';

export async function POST() {
  try {
    await clearAdmin();
    return NextResponse.json({ message: 'Logged out successfully' });
  } catch (error) {
    console.error('Admin logout error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
