import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function POST(request) {
  try {
    // Require admin authentication
    const admin = await requireAdmin();

    const { searchParams } = new URL(request.url);
    const booking_id = parseInt(searchParams.get('id'));

    if (!booking_id) {
      return NextResponse.json(
        { error: 'Booking ID is required' },
        { status: 400 }
      );
    }

    const data = await request.json();

    if (!data || !data.status) {
      return NextResponse.json(
        { error: 'Status is required in request body' },
        { status: 400 }
      );
    }

    const status = (data.status || '').trim().toLowerCase();
    const remarkRaw = typeof data.remark === "string" ? data.remark : "";
    const remark = remarkRaw.trim();

    // Validate status value (Prisma enum uses lowercase)
    const allowedStatuses = ['reviewed', 'approved', 'rejected', 'admin_reviewed', 'submitted', 'pending'];
    if (!allowedStatuses.includes(status)) {
      return NextResponse.json(
        { error: `Invalid status. Must be one of: ${allowedStatuses.join(', ')}` },
        { status: 400 }
      );
    }

    const role = (admin?.role || "").toLowerCase();
    const isSuperadmin = role.includes("superadmin");
    const isAdminApprover = !isSuperadmin && role.includes("admin");
    const isReviewer = !isSuperadmin && !isAdminApprover;

    // Ensure transition matches role
    if (isReviewer && status !== "reviewed" && status !== "rejected") {
      return NextResponse.json({ error: "Reviewer can only set status to reviewed or rejected." }, { status: 403 });
    }
    if (isAdminApprover && status !== "admin_reviewed" && status !== "rejected") {
      return NextResponse.json({ error: "Admin can only set status to admin_reviewed or rejected." }, { status: 403 });
    }
    if (isSuperadmin && status !== "approved" && status !== "rejected") {
      return NextResponse.json({ error: "Superadmin can only set status to approved or rejected." }, { status: 403 });
    }

    // Build update payload
    const updateData = { status };
    if (remark) {
      if (isReviewer) updateData.reviewer_remark = remark;
      else if (isAdminApprover) updateData.admin_remark = remark;
      else if (isSuperadmin) updateData.superadmin_remark = remark;
    }

    // Update status + optional remark
    const booking = await prisma.booking.update({
      where: { id: booking_id },
      data: updateData,
      select: {
        id: true,
        user_id: true,
        purpose: true,
        total_cost: true,
        status: true,
        reviewer_remark: true,
        admin_remark: true,
        superadmin_remark: true,
        created_at: true,
      },
    });

    return NextResponse.json(booking);
  } catch (error) {
    console.error('Admin booking status error:', error);

    if (error.code === 'P2025') {
      return NextResponse.json(
        { error: 'Booking not found' },
        { status: 404 }
      );
    }

    if (error.message === 'Unauthorized. Please login as admin.' || error.message.includes('Access denied')) {
      return NextResponse.json(
        { error: error.message },
        { status: 401 }
      );
    }

    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
