"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAdmin } from "@/context/AdminContext";
import { apiFetch } from "@/lib/api";

const STATUS_LABELS = {
  SUBMITTED: "Submitted (Applicant)",
  REVIEWED: "Reviewed → Admin",
  ADMIN_REVIEWED: "Sent to Super Admin",
  APPROVED: "Approved",
  PENDING: "Pending",
  REJECTED: "Rejected",
};

const getStatusColor = (status) => {
  const statusUpper = status?.toUpperCase() || "";
  switch (statusUpper) {
    case "SUBMITTED":
      return "bg-blue-100 text-blue-800 border-blue-200";
    case "REVIEWED":
      return "bg-indigo-100 text-indigo-800 border-indigo-200";
    case "ADMIN_REVIEWED":
      return "bg-purple-100 text-purple-800 border-purple-200";
    case "APPROVED":
      return "bg-green-100 text-green-800 border-green-200";
    case "PENDING":
      return "bg-yellow-100 text-yellow-800 border-yellow-200";
    case "REJECTED":
      return "bg-red-100 text-red-800 border-red-200";
    default:
      return "bg-gray-100 text-gray-800 border-gray-200";
  }
};

const formatStatusLabel = (status) => {
  if (!status) return "N/A";
  const key = status.toUpperCase();
  return STATUS_LABELS[key] || status;
};

const formatDate = (dateString) => {
  if (!dateString) return "N/A";
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return dateString;
  }
};

export default function AdminBookingsPage() {
  const { admin, loading: authLoading } = useAdmin();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterStatus, setFilterStatus] = useState("ALL");

  useEffect(() => {
    if (authLoading) return;

    async function fetchBookings() {
      try {
        setLoading(true);
        const data = await apiFetch("/auth/admin/bookings.php");
        console.log("bookings data: ", data);
        setBookings(data || []);
        setError(null);
      } catch (err) {
        console.error("Failed to fetch bookings:", err);
        setError("Failed to load bookings");
      } finally {
        setLoading(false);
      }
    }

    fetchBookings();
  }, [authLoading]);

  if (authLoading || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-900 border-r-transparent"></div>
          <p className="mt-4 text-sm text-gray-600">Loading bookings...</p>
        </div>
      </div>
    );
  }

  // Role-based visibility according to flow:
  // - superadmin: sees APPROVED + ADMIN_REVIEWED
  // - admin: sees APPROVED + ADMIN_REVIEWED + REVIEWED
  // - reviewer: sees APPROVED + ADMIN_REVIEWED + REVIEWED + PENDING
  const role = (admin?.role || "").toLowerCase();
  const isSuperAdmin = role.includes("superadmin");
  const isAdmin = !isSuperAdmin && role.includes("admin");
  const isReviewer = !isSuperAdmin && !isAdmin;

  const visibleBookings = bookings.filter((b) => {
    const s = (b.status || "").toLowerCase();

    // Always show rejected and any unknown statuses to all admins
    if (s === "rejected" || !s) return true;

    if (isSuperAdmin) {
      // Superadmin only sees approved and admin_reviewed
      return s === "approved" || s === "admin_reviewed";
    }

    if (isAdmin) {
      // Admin sees approved, admin_reviewed, reviewed
      return s === "approved" || s === "admin_reviewed" || s === "reviewed";
    }

    if (isReviewer) {
      // Reviewer sees approved, admin_reviewed, reviewed, pending
      return (
        s === "approved" ||
        s === "admin_reviewed" ||
        s === "reviewed" ||
        s === "pending"
      );
    }

    // Fallback: show everything
    return true;
  });

  const statusOptions = [
    "ALL",
    ...Array.from(
      new Set(
        visibleBookings
          .map((b) => (b.status || "").toUpperCase())
          .filter((s) => s.trim() !== "")
      )
    ).sort(),
  ];

  const filteredBookings =
    filterStatus === "ALL"
      ? visibleBookings
      : visibleBookings.filter(
          (b) => (b.status || "").toUpperCase() === filterStatus
        );

  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-center">
        <p className="text-sm text-red-800">{error}</p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-6 md:px-8 md:py-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">All Bookings</h1>
          <p className="mt-2 text-sm text-gray-600">
            View and manage all vehicle rental bookings
          </p>
        </div>

        <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="text-sm text-gray-600">
            Showing {filteredBookings.length} of {bookings.length} bookings
          </div>
          <div className="flex items-center gap-2">
            <label
              htmlFor="statusFilter"
              className="text-sm font-medium text-gray-700"
            >
              Filter by status:
            </label>
            <select
              id="statusFilter"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              {statusOptions.map((status) => (
                <option key={status} value={status}>
                  {status.charAt(0) + status.slice(1).toLowerCase()}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filteredBookings.length === 0 ? (
          <div className="rounded-lg border border-gray-200 bg-white p-12 text-center">
            <p className="text-sm text-gray-600">No bookings found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white shadow-sm">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">
                    ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">
                    User
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">
                    Status
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wide text-gray-500">
                    Total Cost
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">
                    Created Date
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wide text-gray-500">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {filteredBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-gray-50">
                    <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-900">
                      {b.id}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">
                      {b.users?.full_name || "N/A"}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getStatusColor(
                          b.status
                        )}`}
                      >
                        {b.status}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-right text-sm font-semibold text-blue-900">
                      PKR {Number(b.total_cost || 0).toLocaleString()}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">
                      {formatDate(b.created_at)}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-right text-sm">
                      <Link
                        href={`/admin/bookings/${b.id}`}
                        className="inline-flex items-center gap-1 font-medium text-blue-600 hover:text-blue-800 hover:underline"
                      >
                        View
                        <svg
                          className="h-4 w-4"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 5l7 7-7 7"
                          />
                        </svg>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}
