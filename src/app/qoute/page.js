"use client";

import { Suspense, useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter, useSearchParams } from "next/navigation";

function QuotePageContent() {
  const [booking, setBooking] = useState(null);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const bookingId = searchParams.get("id");

  useEffect(() => {
    // Don't run fetch until auth is resolved
    if (authLoading) return;
    if (!user) {
      router.replace("/login");
      return;
    }

    if (!bookingId) {
      setLoading(false);
      return;
    }

    async function fetchBooking() {
      try {
        const res = await fetch(
          `/api/bookings/show?id=${bookingId}`
        );
        const data = await res.json();
        setBooking(data.booking);
        setVehicles(data.vehicles || []);
      } catch (err) {
        console.error("Error fetching booking:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchBooking();
  }, [user, authLoading, router, bookingId]);

  if (authLoading || loading) {
    return (
      <main className="min-h-screen bg-white px-4 py-6 md:px-8 md:py-10">
        <div className="mx-auto max-w-4xl text-center">
          Loading quotation...
        </div>
      </main>
    );
  }

  if (!user) return null;

  if (!booking || !vehicles || vehicles.length === 0) {
    return (
      <main className="min-h-screen bg-white px-4 py-6 md:px-8 md:py-10">
        <div className="mx-auto max-w-4xl rounded-lg border border-red-200 bg-red-50 p-6 text-sm text-red-900">
          Price quotation data is not available. Please return to the
          requisition form, complete the details, and generate the quotation
          again.
        </div>
      </main>
    );
  }

  const totalCost = booking.total_cost || 0;

  const loggedInUser = user;

  const displayApplicant = {
    organization: loggedInUser?.organization || "-",
    name: loggedInUser?.full_name || loggedInUser?.name || "-",
    designation: loggedInUser?.designation || "-",
    contact_number: loggedInUser?.contact_number || "-",
    email: loggedInUser?.email || "-",
    office_address: loggedInUser?.office_address || "-",
  };

  const getVehicleLabel = (v) => {
    return v.vehicle_name || "Vehicle";
  };

  const parseBookedDays = (v) => {
    if (Array.isArray(v.booked_days)) return v.booked_days;
    if (typeof v.booked_days === "string") {
      try {
        const parsed = JSON.parse(v.booked_days);
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    }
    return [];
  };

  const getDateRange = (bookedDays) => {
    if (!Array.isArray(bookedDays) || bookedDays.length === 0)
      return { from: "", to: "" };
    const sorted = [...bookedDays].sort();
    return { from: sorted[0], to: sorted[sorted.length - 1] };
  };

  return (
    <main className="min-h-screen bg-white px-4 py-6 md:px-8 md:py-10">
      <div className="mx-auto max-w-4xl space-y-6">
        <header className="border-b border-gray-200 pb-4 text-center">
          <h1 className="text-2xl font-bold text-gray-900">
            PRICE QUOTATION – BULLETPROOF VEHICLE RENTAL
          </h1>
          <p className="mt-1 text-sm text-gray-700">
            This is a system-generated quotation based on the requisition
            details provided by the applicant.
          </p>
        </header>

        <section className="rounded-lg border border-gray-200 bg-white p-4 md:p-6">
          <h2 className="mb-3 text-left text-lg font-semibold text-gray-900">
            Applicant Information
          </h2>
          <div className="grid gap-2 text-sm text-gray-800 md:grid-cols-2">
            <div>
              <p className="font-semibold">Organization / Department</p>
              <p>{displayApplicant.organization}</p>
            </div>
            <div>
              <p className="font-semibold">Name of Applicant</p>
              <p>{displayApplicant.name}</p>
            </div>
            <div>
              <p className="font-semibold">Designation</p>
              <p>{displayApplicant.designation}</p>
            </div>
            <div>
              <p className="font-semibold">Contact</p>
              <p>{displayApplicant.contact_number}</p>
            </div>
            <div>
              <p className="font-semibold">Email</p>
              <p>{displayApplicant.email}</p>
            </div>
            <div>
              <p className="font-semibold">Office Address</p>
              <p>{displayApplicant.office_address}</p>
            </div>
          </div>
        </section>

        <section className="rounded-lg border border-gray-200 bg-white p-4 md:p-6">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">
            Vehicle-wise Price Breakdown
          </h2>
          <div className="overflow-x-auto">
            <table className="min-w-full border border-gray-200 text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="border-b border-gray-200 px-3 py-2 text-left font-medium text-gray-700">
                    #
                  </th>
                  <th className="border-b border-gray-200 px-3 py-2 text-left font-medium text-gray-700">
                    Vehicle
                  </th>
                  <th className="border-b border-gray-200 px-3 py-2 text-left font-medium text-gray-700">
                    Period
                  </th>
                  <th className="border-b border-gray-200 px-3 py-2 text-right font-medium text-gray-700">
                    Days
                  </th>
                  <th className="border-b border-gray-200 px-3 py-2 text-right font-medium text-gray-700">
                    Daily Rate (PKR)
                  </th>
                  <th className="border-b border-gray-200 px-3 py-2 text-right font-medium text-gray-700">
                    Total (PKR)
                  </th>
                </tr>
              </thead>
              <tbody>
                {vehicles.map((v, index) => {
                  const bookedDays = parseBookedDays(v);
                  const days = v.total_days || bookedDays.length || 0;
                  const rate = v.daily_rent || 0;
                  const lineTotal = v.total_price || 0;
                  const dateRange = getDateRange(bookedDays);

                  return (
                    <tr
                      key={v.id || index}
                      className="odd:bg-white even:bg-gray-50"
                    >
                      <td className="border-b border-gray-200 px-3 py-2">
                        {index + 1}
                      </td>
                      <td className="border-b border-gray-200 px-3 py-2">
                        {getVehicleLabel(v)}
                      </td>
                      <td className="border-b border-gray-200 px-3 py-2">
                        {dateRange.from && dateRange.to
                          ? `${dateRange.from} to ${dateRange.to}`
                          : "-"}
                      </td>
                      <td className="border-b border-gray-200 px-3 py-2 text-right">
                        {days || "-"}
                      </td>
                      <td className="border-b border-gray-200 px-3 py-2 text-right">
                        {rate ? Math.round(rate).toLocaleString() : "0"}
                      </td>
                      <td className="border-b border-gray-200 px-3 py-2 text-right">
                        {lineTotal
                          ? Math.round(lineTotal).toLocaleString()
                          : "0"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="bg-gray-100">
                  <td
                    colSpan={5}
                    className="px-3 py-2 text-right text-sm font-semibold text-gray-900"
                  >
                    Grand Total:
                  </td>
                  <td className="px-3 py-2 text-right text-sm font-semibold text-blue-900">
                    {(totalCost || 0).toLocaleString()} PKR
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </section>

        <section className="rounded-lg border border-gray-200 bg-gray-50 p-4 text-xs text-gray-700">
          This quotation is generated for internal departmental use only and
          does not constitute a financial sanction. Final approval will be
          subject to the competent authority&apos;s decision and applicable
          government rules.
        </section>

        <section className="flex justify-end">
          <button
            type="button"
            className="inline-flex items-center rounded-md border border-blue-900 bg-blue-900 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-900 focus:ring-offset-2"
            onClick={() => {
              alert("Application submitted.");
            }}
          >
            Submit Application
          </button>
        </section>
      </div>
    </main>
  );
}

export default function QuotePage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-white px-4 py-6 md:px-8 md:py-10">
          <div className="mx-auto max-w-4xl text-center">
            Loading quotation...
          </div>
        </main>
      }
    >
      <QuotePageContent />
    </Suspense>
  );
}
