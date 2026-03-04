import { NextResponse } from 'next/server';
import { verifyAdminPassword, setAdmin } from '@/lib/auth';

export async function POST(request) {
  try {
    const data = await request.json();
    const email = (data.email || '').trim();
    const password = data.password || '';

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email & Password are required' },
        { status: 400 }
      );
    }

    const admin = await verifyAdminPassword(email, password);
    if (!admin) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    // Set session cookie
    await setAdmin(admin);

    return NextResponse.json({
      message: 'Login successful',
      admin: admin,
    });
  } catch (error) {
    console.error('Admin login error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
