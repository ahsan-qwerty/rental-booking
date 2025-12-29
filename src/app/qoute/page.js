"use client";

import { useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";

export default function QuotePage({ searchParams }) {
  const { user } = useAuth();
  const raw = searchParams?.data;
  const router = useRouter();

  useEffect(() => {
    console.log("user: ", user);
    if (!user) {
      router.replace("/login");
    }
  }, [user, router]);

  // let requisition = null;
  // try {
  //   if (raw) {
  //     requisition = JSON.parse(decodeURIComponent(raw));
  //   }
  // } catch (e) {
  //   requisition = null;
  // }

  useEffect(() => {
    fetch(
      `http://localhost/tdap-bp-cars-backend/api/applications/${searchParams.id}`
    )
      .then((res) => res.json())
      .then(setRequisition);
  }, [searchParams.id]);

  if (!requisition) {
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

  const { applicant, vehicles = [], totalCost } = requisition;

  const loggedInUser = user;

  const displayApplicant = {
    organization: loggedInUser?.organization || applicant?.organization || "-",
    name:
      loggedInUser?.full_name || loggedInUser?.name || applicant?.name || "-",
    designation: loggedInUser?.designation || applicant?.designation || "-",
    contact_number: loggedInUser?.contact_number || "-",
    email: loggedInUser?.email || applicant?.email || "-",
    office_address: loggedInUser?.office_address || "-",
  };

  const getVehicleLabel = (v) => {
    // If backend later sends a name field, prefer that
    if (v.vehicleName) return v.vehicleName;
    // Fallback to id/code
    return v.vehicleType || "Vehicle";
  };

  const getDailyRateFromPayload = (v) => {
    const days = v.days || (Array.isArray(v.dates) ? v.dates.length : 0);
    if (!days) return 0;
    const total = v.estimatedCost || 0;
    return total / days;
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
                  const days =
                    v.days || (Array.isArray(v.dates) ? v.dates.length : 0);
                  const rate = getDailyRateFromPayload(v);
                  const lineTotal = v.estimatedCost || days * rate || 0;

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
                        {v.dateFrom && v.dateTo
                          ? `${v.dateFrom} to ${v.dateTo}`
                          : "-"}
                      </td>
                      <td className="border-b border-gray-200 px-3 py-2 text-right">
                        {days || "-"}
                      </td>
                      <td className="border-b border-gray-200 px-3 py-2 text-right">
                        {rate ? Math.round(rate).toLocaleString() : "0"}
                      </td>
                      <td className="border-b border-gray-200 px-3 py-2 text-right">
                        {lineTotal ? lineTotal.toLocaleString() : "0"}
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
