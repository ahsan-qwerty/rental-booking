import { NextResponse } from 'next/server';
import { verifyUserPassword, setUser } from '@/lib/auth';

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

        const user = await verifyUserPassword(email, password);
        if (!user) {
            return NextResponse.json(
                { error: 'Invalid credentials' },
                { status: 401 }
            );
        }

        // Set session cookie
        await setUser(user);

        return NextResponse.json({
            message: 'Login successful',
            user: user,
        });
    } catch (error) {
        console.error('Login error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
