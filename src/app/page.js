"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import {
  calculateDays,
  calculateVehicleCost,
  calculateTotalCost,
} from "@/lib/pricing";
import { isVehicleAvailable } from "@/lib/availability";
import { VEHICLE_OPTIONS } from "@/lib/constants";
import { applicantSchema } from "@/lib/utils";
import Protected from "@/components/Protected";

/* ----------------------------------
   Initial State
-----------------------------------*/

const emptyVehicle = (id) => ({
  id,
  vehicleType: "",
  dateFrom: "",
  dateTo: "",
  days: 0,
  available: false,
  estimatedCost: 0,
});

const initialState = {
  applicant: {
    organization: "",
    name: "",
    designation: "",
    contact: "",
    email: "",
    officeAddress: "",
  },
  purpose: "",
  sopAccepted: false,
  vehicles: [emptyVehicle("1")],
  totalCost: 0,
  status: "DRAFT",
};

/* ----------------------------------
   Component
-----------------------------------*/

export default function Home() {
  const [requisition, setRequisition] = useState(initialState);
  const router = useRouter();

  /* ----------------------------------
     Generic Change Handler
  -----------------------------------*/

  const handleChange = (path, value) => {
    setRequisition((prev) => {
      const updated = structuredClone(prev);
      const keys = path.split(".");
      let ref = updated;

      while (keys.length > 1) {
        ref = ref[keys.shift()];
      }
      ref[keys[0]] = value;

      // Recalculate vehicle derived fields
      updated.vehicles = updated.vehicles.map(deriveVehicle);
      updated.totalCost = calculateTotalCost(updated.vehicles);

      return updated;
    });
  };

  /* ----------------------------------
     Vehicle Helpers
  -----------------------------------*/

  const deriveVehicle = (vehicle) => {
    const days = calculateDays(vehicle.dateFrom, vehicle.dateTo);
    return {
      ...vehicle,
      days,
      available: isVehicleAvailable(vehicle),
      estimatedCost: calculateVehicleCost({ ...vehicle, days }),
    };
  };

  const addVehicle = () => {
    handleChange("vehicles", [
      ...requisition.vehicles,
      emptyVehicle(Date.now().toString()),
    ]);
  };

  const removeVehicle = (id) => {
    handleChange(
      "vehicles",
      requisition.vehicles.filter((v) => v.id !== id)
    );
  };

  /* ----------------------------------
     Exclusive Vehicle Logic
  -----------------------------------*/

  const getAvailableVehicleOptions = (currentIndex) => {
    const selected = requisition.vehicles
      .filter((_, idx) => idx !== currentIndex)
      .map((v) => v.vehicleType)
      .filter(Boolean);

    return VEHICLE_OPTIONS.filter((opt) => !selected.includes(opt.value));
  };

  /* ----------------------------------
     Form Submission
  -----------------------------------*/

  const handleSubmit = (e) => {
    e.preventDefault();

    const payload = {
      ...requisition,
      status: "SUBMITTED",
    };

    const encoded = encodeURIComponent(JSON.stringify(payload));
    router.push(`/qoute?data=${encoded}`);
  };

  const handleAdminPreview = () => {
    const encoded = encodeURIComponent(
      JSON.stringify({ ...requisition, status: "SUBMITTED" })
    );
    router.push(`/admin-preview?data=${encoded}`);
  };

  const canSubmit = requisition.sopAccepted;

  /* ----------------------------------
     JSX
  -----------------------------------*/

  return (
    <Protected>
      <main className="min-h-screen bg-slate-50 px-4 py-6 md:px-8 md:py-10">
        <form onSubmit={handleSubmit} className="mx-auto max-w-5xl space-y-6">
          <header className="rounded-lg border border-gray-200 bg-white p-5 md:p-6">
            <p className="text-xs font-semibold text-center uppercase tracking-wide text-gray-600">
              Trade Development Authority of Pakistan (TDAP)
            </p>
            <h1 className="mt-1 text-center text-xl font-bold text-gray-900 md:text-2xl">
              REQUISITION FORM FOR BULLETPROOF VEHICLES OF TDAP ON RENT BASIS
            </h1>
          </header>

          {/* Applicant Info */}
          <section className="rounded-lg border border-gray-200 bg-white p-5 md:p-6">
            <p className="mt-2 text-sm text-gray-700">
              Please complete all fields carefully. This form is for official
              use only and will be used to generate an internal quotation and
              administrative preview.
            </p>
            <h2 className="mb-4 text-lg font-semibold text-gray-900">
              Applicant Information
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              {Object.entries(applicantSchema).map(([key, config]) => {
                const value = requisition.applicant[key] || "";

                const commonProps = {
                  id: key,
                  name: key,
                  required: config.required,
                  maxLength: config.maxLength,
                  placeholder: config.placeholder,
                  className:
                    "mt-1 w-full rounded border px-3 py-2 text-sm focus:border-blue-900 focus:outline-none focus:ring-1 focus:ring-blue-900",
                  value,
                  onChange: (e) =>
                    handleChange(`applicant.${key}`, e.target.value),
                };

                return (
                  <div key={key}>
                    <label
                      htmlFor={key}
                      className="text-sm font-medium text-gray-900"
                    >
                      {config.label}
                    </label>

                    {config.type === "textarea" ? (
                      <textarea rows={3} {...commonProps} />
                    ) : (
                      <input
                        type={config.type}
                        pattern={config.pattern}
                        {...commonProps}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Purpose */}
          <section className="rounded-lg border border-gray-200 bg-white p-5 md:p-6">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">
              Purpose
            </h2>
            <label className="text-sm font-medium text-gray-900">
              Purpose of Hiring Bulletproof Vehicles
            </label>
            <textarea
              rows={4}
              className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 shadow-sm focus:border-blue-900 focus:outline-none focus:ring-1 focus:ring-blue-900"
              value={requisition.purpose}
              onChange={(e) => handleChange("purpose", e.target.value)}
            />
            <p className="mt-1 text-xs text-gray-500">
              Briefly describe the official event, delegation, or activity for
              which the vehicles are required.
            </p>
          </section>

          {/* Vehicles */}
          <section className="rounded-lg border border-gray-200 bg-white p-5 md:p-6">
            <div className="mb-4 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  Vehicle Requirements
                </h2>
                <p className="text-xs text-gray-600">
                  Select vehicle types and travel dates. Each vehicle can only
                  be selected once.
                </p>
              </div>
              <Button type="button" variant="secondary" onClick={addVehicle}>
                Add Vehicle
              </Button>
            </div>

            {requisition.vehicles.map((v, i) => (
              <div
                key={v.id}
                className="mb-4 rounded-md border border-gray-200 bg-gray-50 p-4"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-gray-800">
                    Vehicle #{i + 1}
                  </p>
                  <button
                    type="button"
                    onClick={() => removeVehicle(v.id)}
                    className="text-xs font-medium text-red-700 hover:underline"
                  >
                    Remove
                  </button>
                </div>

                <div className="mt-3 grid gap-3 md:grid-cols-4">
                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor={`vehicle-${v.id}`}
                      className="text-sm font-medium text-gray-900"
                    >
                      Vehicle Type
                    </label>
                    <select
                      id={`vehicle-${v.id}`}
                      value={v.vehicleType}
                      onChange={(e) =>
                        handleChange(
                          `vehicles.${i}.vehicleType`,
                          e.target.value
                        )
                      }
                      className="rounded-md border border-gray-300 bg-white px-2 py-2 text-sm text-gray-900 shadow-sm focus:border-blue-900 focus:outline-none focus:ring-1 focus:ring-blue-900"
                    >
                      <option value="">Select vehicle</option>
                      {getAvailableVehicleOptions(i).map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor={`from-${v.id}`}
                      className="text-sm font-medium text-gray-900"
                    >
                      Date From
                    </label>
                    <input
                      id={`from-${v.id}`}
                      type="date"
                      value={v.dateFrom}
                      onChange={(e) =>
                        handleChange(`vehicles.${i}.dateFrom`, e.target.value)
                      }
                      className="rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 shadow-sm focus:border-blue-900 focus:outline-none focus:ring-1 focus:ring-blue-900"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor={`to-${v.id}`}
                      className="text-sm font-medium text-gray-900"
                    >
                      Date To
                    </label>
                    <input
                      id={`to-${v.id}`}
                      type="date"
                      value={v.dateTo}
                      onChange={(e) =>
                        handleChange(`vehicles.${i}.dateTo`, e.target.value)
                      }
                      className="rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 shadow-sm focus:border-blue-900 focus:outline-none focus:ring-1 focus:ring-blue-900"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor={`days-${v.id}`}
                      className="text-sm font-medium text-gray-900"
                    >
                      No. of Days
                    </label>
                    <input
                      id={`days-${v.id}`}
                      readOnly
                      value={v.days || ""}
                      className="rounded-md border border-gray-300 bg-gray-100 px-3 py-2 text-sm text-gray-900"
                    />
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                  <div>
                    <span className="font-medium text-gray-700">
                      Availability:{" "}
                    </span>
                    <span
                      className={
                        v.available
                          ? "inline-flex items-center rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-800"
                          : "inline-flex items-center rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-800"
                      }
                    >
                      {v.available ? "Available" : "Not Available"}
                    </span>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">
                      Estimated Cost:{" "}
                    </span>
                    <span className="font-semibold text-blue-900">
                      {v.estimatedCost.toLocaleString()} PKR
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </section>

          {/* SOP */}
          <section className="rounded-lg border border-gray-200 bg-white p-5 md:p-6">
            <h2 className="mb-3 text-lg font-semibold text-gray-900">Note</h2>
            <ol className="list-[upper-alpha] list-inside text-sm text-gray-700">
              <li className="mb-2 text-sm text-gray-700 font-medium">
                Fuel, BF vehicle Staff / Drivers&apos; food will be borne by the
                Clients.
              </li>
              <li className="mb-2 text-sm text-gray-700 font-medium">
                Vehicles will be used within a City.
              </li>
            </ol>
            <p className="mb-2 text-sm text-gray-700">
              The undersigned applicant undertakes to comply with all approved
              Standard Operating Procedures (SOPs) for use of TDAP bulletproof
              vehicles. Vehicles will be used strictly for official purposes and
              all movements shall be logged for audit and review.
            </p>
            <label className="flex items-start gap-2 text-sm text-gray-900">
              <input
                type="checkbox"
                className="mt-1 h-4 w-4 rounded border-gray-300 text-blue-900 focus:ring-blue-900"
                checked={requisition.sopAccepted}
                onChange={(e) => handleChange("sopAccepted", e.target.checked)}
              />
              <span>
                I have read and understood the SOPs governing the use of TDAP
                bulletproof vehicles and agree to abide by them.
              </span>
            </label>
          </section>

          {/* Actions */}
          <section className="flex flex-col gap-2 rounded-lg border border-gray-200 bg-white p-4 md:flex-row md:items-center md:justify-between">
            <p className="text-xs text-gray-600">
              On submission, this information will be used to generate a price
              quotation. No external API calls are made at this stage.
            </p>
            <div className="flex justify-end gap-2">
              {/* <Button
              type="button"
              variant="secondary"
              disabled={!canSubmit}
              onClick={handleAdminPreview}
            >
              Admin Preview
            </Button> */}
              <Button type="submit" disabled={!canSubmit}>
                Generate Quotation
              </Button>
            </div>
          </section>
        </form>
      </main>
    </Protected>
  );
}
