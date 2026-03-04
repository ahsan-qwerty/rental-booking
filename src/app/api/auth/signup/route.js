import { NextResponse } from 'next/server';
import { hashPassword } from '@/lib/auth';
import { query } from '@/lib/db';

export async function POST(request) {
    try {
        const data = await request.json();

        const organization = (data.organization || '').trim();
        const full_name = (data.full_name || '').trim();
        const designation = (data.designation || '').trim();
        const contact_number = (data.contact_number || '').trim();
        const office_address = (data.office_address || '').trim();
        const email = (data.email || '').trim();
        const password = data.password || '';

        if (!organization || !full_name || !designation || !contact_number || !office_address || !email || !password) {
            return NextResponse.json(
                { error: 'All fields are required' },
                { status: 400 }
            );
        }

        const password_hash = await hashPassword(password);

        try {
            await query(
                'INSERT INTO users (organization, full_name, designation, contact_number, office_address, email, password_hash) VALUES (?, ?, ?, ?, ?, ?, ?)',
                [organization, full_name, designation, contact_number, office_address, email, password_hash]
            );

            return NextResponse.json({ message: 'User registered successfully' });
        } catch (error) {
            // Check if it's a duplicate email error
            if (error.code === 'ER_DUP_ENTRY' || error.message.includes('Duplicate entry')) {
                return NextResponse.json(
                    { error: 'Email already registered' },
                    { status: 409 }
                );
            }
            throw error;
        }
    } catch (error) {
        console.error('Signup error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
