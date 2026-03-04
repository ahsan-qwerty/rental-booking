import { NextResponse } from 'next/server';
import { getAdmin } from '@/lib/auth';

export async function GET() {
  try {
    const admin = await getAdmin();

    if (!admin) {
      return NextResponse.json({
        loggedIn: false,
        admin: null,
      });
    }

    return NextResponse.json({
      loggedIn: true,
      admin: {
        id: admin.id,
        full_name: admin.full_name,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (error) {
    console.error('Admin me error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
