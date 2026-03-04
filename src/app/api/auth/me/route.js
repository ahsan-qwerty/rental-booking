import { NextResponse } from 'next/server';
import { getUser } from '@/lib/auth';

export async function GET() {
    try {
        const user = await getUser();

        if (!user) {
            return NextResponse.json({
                loggedIn: false,
                user: null,
            });
        }

        return NextResponse.json({
            loggedIn: true,
            user: {
                id: user.id,
                full_name: user.full_name,
                email: user.email,
                organization: user.organization,
                designation: user.designation,
                contact_number: user.contact_number,
                office_address: user.office_address,
            },
        });
    } catch (error) {
        console.error('Me error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
