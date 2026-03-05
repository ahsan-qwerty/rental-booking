"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { useAdmin } from "@/context/AdminContext";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { generateBookingInvoicePdf } from "@/lib/invoicePdf";
import { generateBookingQuotationPdf } from "@/lib/quotationPdf";

const STATUS_LABELS = {
  SUBMITTED: "Submitted (Applicant)",
  REVIEWED: "Reviewed",
  ADMIN_REVIEWED: "Sent for Approval",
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
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return dateString;
  }
};

const parseBookedDays = (bookedDays) => {
  if (Array.isArray(bookedDays)) return bookedDays;
  if (typeof bookedDays === "string") {
    try {
      const parsed = JSON.parse(bookedDays);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
};

export default function AdminBookingDetailsPage() {
  const { id } = useParams();
  const { admin, loading: authLoading } = useAdmin();

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reviewing, setReviewing] = useState(false);
  const [reviewError, setReviewError] = useState(null);
  const [remark, setRemark] = useState("");

  useEffect(() => {
    if (!id || authLoading) return;

    async function fetchBooking() {
      try {
        setLoading(true);
        // Note: Backend uses adminAuth() which expects JWT tokens
        // If you get "No Token" error, the backend needs to use session-based auth
        // OR the frontend needs to send JWT tokens
        const data = await apiFetch(`/auth/admin/bookings/show?id=${id}`);

        if (data.error) {
          setError(data.error);
        } else {
          // Backend returns booking with users and vehicles nested
          setBooking(data);
          // Pre-fill remark for current role (if any)
          const role = (admin?.role || "").toLowerCase();
          const isSuperadmin = role.includes("superadmin");
          const isAdminApprover = !isSuperadmin && role.includes("admin");
          const isReviewer = !isSuperadmin && !isAdminApprover;

          const existingRemark = isSuperadmin
            ? data.superadmin_remark
            : isAdminApprover
              ? data.admin_remark
              : isReviewer
                ? data.reviewer_remark
                : "";
          setRemark(existingRemark || "");
        }
      } catch (err) {
        console.error("Failed to fetch booking:", err);
        setError(err.message || "Failed to load booking details");
      } finally {
        setLoading(false);
      }
    }

    fetchBooking();
  }, [id, authLoading]);

  if (authLoading || loading) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 py-6 md:px-8 md:py-10">
        <div className="mx-auto max-w-6xl">
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-900 border-r-transparent"></div>
              <p className="mt-4 text-sm text-gray-600">
                Loading booking details...
              </p>
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (error || !booking) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 py-6 md:px-8 md:py-10">
        <div className="mx-auto max-w-6xl">
          <Link
            href="/admin/bookings"
            className="mb-6 inline-flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800"
          >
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
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Back to bookings
          </Link>
          <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-center">
            <svg
              className="mx-auto h-12 w-12 text-red-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <h3 className="mt-4 text-lg font-semibold text-red-900">
              {error || "Booking not found"}
            </h3>
            <p className="mt-2 text-sm text-red-700">
              The booking you're looking for doesn't exist or couldn't be
              loaded.
            </p>
          </div>
        </div>
      </main>
    );
  }

  const vehicles = booking.vehicles || [];
  const user = booking.users || null;
  const role = (admin?.role || "").toLowerCase();
  const isSuperadmin = role.includes("superadmin");
  const isAdminApprover = !isSuperadmin && role.includes("admin");
  const isReviewer = !isSuperadmin && !isAdminApprover;

  const currentStatus = (booking.status || "").toLowerCase();

  // Determine allowed action based on current status and role
  const canReviewerAct =
    isReviewer &&
    (currentStatus === "pending" || currentStatus === "submitted");
  const canAdminAct = isAdminApprover && currentStatus === "reviewed";
  const canSuperadminAct = isSuperadmin && currentStatus === "admin_reviewed";

  let targetStatus = null;
  if (canSuperadminAct) {
    targetStatus = "approved";
  } else if (canAdminAct) {
    targetStatus = "admin_reviewed";
  } else if (canReviewerAct) {
    targetStatus = "reviewed";
  }

  const isReviewed = !!targetStatus
    ? currentStatus === targetStatus
    : currentStatus === "approved" ||
    currentStatus === "admin_reviewed" ||
    currentStatus === "reviewed";

  const handleMarkReviewed = async () => {
    if (reviewing || !targetStatus) return;
    setReviewError(null);
    try {
      setReviewing(true);
      // Endpoint expects: GET parameter 'id' and POST body with 'status'
      // Reviewer -> reviewed, Admin -> admin_reviewed, Super Admin -> approved
      const statusToSend = targetStatus;
      const res = await apiFetch(
        `/auth/admin/bookings/status?id=${booking.id}`,
        {
          method: "POST",
          body: JSON.stringify({ status: statusToSend, remark }),
        }
      );

      if (res.error) {
        throw new Error(res.error);
      }

      // Backend returns updated booking object
      setBooking((prev) => ({
        ...prev,
        ...res,
        status: res.status || statusToSend,
      }));
    } catch (err) {
      console.error("Failed to mark reviewed:", err);
      setReviewError(err.message || "Failed to mark as reviewed");
    } finally {
      setReviewing(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-6 md:px-8 md:py-10">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Back Button & Actions */}
        <div className="flex flex-col gap-3 justify-between md:flex-row md:items-center">
          <Link
            href="/admin/bookings"
            className="inline-flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-blue-900 transition-colors"
          >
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
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Back to bookings
          </Link>

          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={async () => {
                try {
                  // Transform vehicles data to match PDF function expectations
                  const transformedVehicles = vehicles.map((v) => ({
                    ...v,
                    vehicle_name: v.name || v.vehicle_name || "Bulletproof Vehicle",
                  }));

                  await generateBookingQuotationPdf({
                    booking,
                    vehicles: transformedVehicles,
                    renter: user,
                  });
                } catch (err) {
                  console.error("Failed to generate quotation:", err);
                  alert("Failed to generate quotation. Please try again.");
                }
              }}
              disabled={!booking || !vehicles?.length}
              className="inline-flex items-center justify-center gap-2 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:border-gray-300 disabled:bg-gray-200"
            >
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
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              Download Quotation
            </button>
            {booking?.status?.toUpperCase() === "APPROVED" && (
              <button
                type="button"
                onClick={async () => {
                  try {
                    // Transform vehicles data to match PDF function expectations
                    const transformedVehicles = vehicles.map((v) => ({
                      ...v,
                      vehicle_name: v.name || v.vehicle_name || "Bulletproof Vehicle",
                    }));

                    await generateBookingInvoicePdf({
                      booking,
                      vehicles: transformedVehicles,
                      renter: user,
                    });
                  } catch (err) {
                    console.error("Failed to generate invoice:", err);
                    alert("Failed to generate invoice. Please try again.");
                  }
                }}
                disabled={!booking || !vehicles?.length}
                className="inline-flex items-center justify-center gap-2 rounded-md border border-blue-900 bg-blue-900 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:border-gray-300 disabled:bg-gray-200"
              >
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
                    d="M12 4v12m0 0l-4-4m4 4l4-4M6 20h12"
                  />
                </svg>
                Download Invoice (PDF)
              </button>
            )}
          </div>
        </div>

        {/* Header */}
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-50 text-blue-900">
                  <svg
                    className="h-6 w-6"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">
                    Booking #{booking.id}
                  </h1>
                  <p className="mt-1 text-sm text-gray-500">
                    Created on {formatDate(booking.created_at)}
                  </p>
                </div>
              </div>
            </div>
            <div>
              <span
                className={`inline-flex items-center rounded-full border px-3 py-1 text-sm font-semibold ${getStatusColor(
                  booking.status
                )}`}
              >
                {formatStatusLabel(booking.status)}
              </span>
            </div>
          </div>
        </div>

        {/* User Information */}
        {user && (
          <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">
              Applicant Information
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                  Name
                </p>
                <p className="mt-1 text-sm text-gray-900">
                  {user.full_name || "N/A"}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                  Email
                </p>
                <p className="mt-1 text-sm text-gray-900">
                  {user.email || "N/A"}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                  Organization
                </p>
                <p className="mt-1 text-sm text-gray-900">
                  {user.organization || "N/A"}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                  Designation
                </p>
                <p className="mt-1 text-sm text-gray-900">
                  {user.designation || "N/A"}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                  Contact Number
                </p>
                <p className="mt-1 text-sm text-gray-900">
                  {user.contact_number || "N/A"}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                  Office Address
                </p>
                <p className="mt-1 text-sm text-gray-900">
                  {user.office_address || "N/A"}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Booking Information */}
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">
            Booking Information
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                Purpose
              </p>
              <p className="mt-1 text-sm text-gray-900">
                {booking.purpose || "N/A"}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                Total Cost
              </p>
              <p className="mt-1 text-lg font-bold text-blue-900">
                PKR {Number(booking.total_cost || 0).toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                Status
              </p>
              <p className="mt-1">
                <span
                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getStatusColor(
                    booking.status
                  )}`}
                >
                  {formatStatusLabel(booking.status)}
                </span>
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                Created At
              </p>
              <p className="mt-1 text-sm text-gray-900">
                {formatDate(booking.created_at)}
              </p>
            </div>
          </div>
        </div>

        {/* Vehicles Section */}
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">
              Vehicle Details
            </h2>
            <span className="text-sm text-gray-500">
              {vehicles.length} {vehicles.length === 1 ? "vehicle" : "vehicles"}
            </span>
          </div>

          {vehicles.length === 0 ? (
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-8 text-center">
              <svg
                className="mx-auto h-12 w-12 text-gray-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"
                />
              </svg>
              <p className="mt-4 text-sm text-gray-600">
                No vehicles found for this booking.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">
                      Vehicle
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wide text-gray-500">
                      Daily Rent
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wide text-gray-500">
                      Days
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wide text-gray-500">
                      Total Price
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">
                      Booked Days
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                  {vehicles.map((v, index) => {
                    const bookedDays = parseBookedDays(v.booked_days);
                    return (
                      <tr
                        key={v.id}
                        className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}
                      >
                        <td className="whitespace-nowrap px-4 py-4 text-sm font-medium text-gray-900">
                          {v.name || "N/A"}
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 text-right text-sm text-gray-900">
                          PKR {Math.round(v.daily_rent || 0).toLocaleString()}
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 text-right text-sm text-gray-900">
                          {v.total_days || 0}
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 text-right text-sm font-semibold text-blue-900">
                          PKR {Math.round(v.total_price || 0).toLocaleString()}
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-600">
                          <div className="flex flex-wrap gap-1">
                            {bookedDays.length > 0 ? (
                              bookedDays.map((day, idx) => (
                                <span
                                  key={idx}
                                  className="inline-flex items-center rounded-md bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700"
                                >
                                  {day}
                                </span>
                              ))
                            ) : (
                              <span className="text-gray-400">
                                No days booked
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot className="bg-gray-50">
                  <tr>
                    <td
                      colSpan={4}
                      className="px-4 py-3 text-right text-sm font-semibold text-gray-900"
                    >
                      Grand Total:
                    </td>
                    <td className="px-4 py-3 text-right text-sm font-bold text-blue-900">
                      PKR {Number(booking.total_cost || 0).toLocaleString()}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </div>

        {/* Remarks */}
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">Remarks</h2>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-md border border-gray-200 bg-gray-50 p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-600">
                Reviewer
              </p>
              <p className="mt-2 whitespace-pre-wrap text-sm text-gray-900">
                {booking.reviewer_remark || "—"}
              </p>
            </div>
            <div className="rounded-md border border-gray-200 bg-gray-50 p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-600">
                Admin
              </p>
              <p className="mt-2 whitespace-pre-wrap text-sm text-gray-900">
                {booking.admin_remark || "—"}
              </p>
            </div>
            <div className="rounded-md border border-gray-200 bg-gray-50 p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-600">
                Super Admin
              </p>
              <p className="mt-2 whitespace-pre-wrap text-sm text-gray-900">
                {booking.superadmin_remark || "—"}
              </p>
            </div>
          </div>

          {/* Current role remark input */}
          {!!targetStatus && (
            <div className="mt-5">
              <label className="block text-sm font-medium text-gray-900">
                Your remark ({isSuperadmin ? "Super Admin" : isAdminApprover ? "Admin" : "Reviewer"})
              </label>
              <textarea
                value={remark}
                onChange={(e) => setRemark(e.target.value)}
                rows={4}
                placeholder="Write your remarks here…"
                className="mt-2 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 shadow-sm focus:border-blue-900 focus:outline-none focus:ring-1 focus:ring-blue-900"
              />
              <p className="mt-2 text-xs text-gray-600">
                This remark will be saved when you click the approve/recommend button.
              </p>
            </div>
          )}
        </div>

        {/* */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            onClick={handleMarkReviewed}
            disabled={isReviewed || reviewing || !targetStatus}
            className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium text-white shadow-sm transition ${isReviewed || !targetStatus
              ? "bg-green-500/80 cursor-not-allowed"
              : reviewing
                ? "bg-blue-400 cursor-wait"
                : "bg-blue-600 hover:bg-blue-700"
              }`}
            aria-disabled={isReviewed || reviewing}
          >
            {reviewing ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-r-transparent"></span>
                Updating...
              </>
            ) : isReviewed ? (
              <>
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
                    d="M5 13l4 4L19 7"
                  />
                </svg>
                {isSuperadmin
                  ? "Approved"
                  : isAdminApprover
                    ? "Recommended to Super Admin"
                    : "Recommended to Admin"}
              </>
            ) : (
              <>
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
                    d="M12 4v16m8-8H4"
                  />
                </svg>
                {isSuperadmin
                  ? "Approve"
                  : isAdminApprover
                    ? "Recommend to Super Admin"
                    : "Recommend to Admin"}
              </>
            )}
          </button>
          {reviewError && (
            <span className="text-sm text-red-600">{reviewError}</span>
          )}
        </div>
      </div>
    </main>
  );
}
