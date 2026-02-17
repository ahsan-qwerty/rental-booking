"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { calculateTotalCost } from "@/lib/pricing";
import Protected from "@/components/Protected";
import DatePicker from "react-datepicker";
import { useAuth } from "@/context/AuthContext";

/* ----------------------------------
   Helpers
-----------------------------------*/

const formatDateLocal = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const parseDateLocal = (dateStr) => {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d);
};

/* ----------------------------------
   Initial State
-----------------------------------*/

const emptyVehicle = (id) => ({
  id,
  vehicleType: "",
  dates: [], // array of selected individual days (YYYY-MM-DD)
  dateFrom: "",
  dateTo: "",
  days: 0,
  available: false,
  estimatedCost: 0,
});

const initialState = {
  purpose: "",
  sopAccepted: false,
  vehicles: [emptyVehicle("1")],
  totalCost: 0,
  status: "DRAFT",
};

export default function Home() {
  const { user } = useAuth();
  const [requisition, setRequisition] = useState(initialState);
  // NEW: fetched from backend
  const [vehicleOptions, setVehicleOptions] = useState([]);
  const router = useRouter();

  useEffect(() => {
    if (!user) {
      router.push("/login");
    }
  });

  useEffect(() => {
    fetch("http://localhost/tdap-bp-cars-backend/api/vehicles/list.php")
      .then((res) => res.json())
      .then((data) => {
        setVehicleOptions(
          data.vehicles.map((v) => ({
            value: v.id.toString(),
            // label: `${v.name} — Rs ${v.daily_rent}/day`,
            label: `${v.name}`,
            daily_rent: v.daily_rent,
            late_charges: v.late_charges,
          }))
        );
      })
      .catch(() => setVehicleOptions([]));
  }, []);

  const handleChange = (path, value) => {
    setRequisition((prev) => {
      const updated = structuredClone(prev);
      const keys = path.split(".");
      let ref = updated;

      while (keys.length > 1) {
        ref = ref[keys.shift()];
      }
      ref[keys[0]] = value;

      // 🔹 recalc derived for each vehicle
      updated.vehicles = updated.vehicles.map(deriveVehicle);
      updated.totalCost = calculateTotalCost(updated.vehicles);

      return updated;
    });
  };

  const deriveVehicle = (vehicle) => {
    const dates = Array.isArray(vehicle.dates) ? [...vehicle.dates] : [];
    dates.sort();

    const days = dates.length;
    const dateFrom = days ? dates[0] : "";
    const dateTo = days ? dates[days - 1] : "";

    const selectedVehicle = vehicleOptions.find(
      (opt) => opt.value === vehicle.vehicleType
    );
    const dailyRent = selectedVehicle
      ? Number(selectedVehicle.daily_rent || 0)
      : 0;
    const estimatedCost = days * dailyRent;

    return {
      ...vehicle,
      dates,
      dateFrom,
      dateTo,
      days,
      available: days > 0,
      estimatedCost,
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

  const getAvailableVehicleOptions = (currentIndex) => {
    const selected = requisition.vehicles
      .filter((_, idx) => idx !== currentIndex)
      .map((v) => v.vehicleType)
      .filter(Boolean);

    // console.log("vehicleOptions: ", vehicleOptions);

    return vehicleOptions.filter((opt) => !selected.includes(opt.value));
  };

  const loadVehicleAvailability = (vehicleIndex, vehicleId) => {
    if (!vehicleId) return;

    const today = new Date();
    const startStr = formatDateLocal(today);
    const horizon = new Date();
    horizon.setMonth(horizon.getMonth() + 3); // next 3 months, UI-only choice
    const endStr = formatDateLocal(horizon);

    fetch(
      "http://localhost/tdap-bp-cars-backend/api/vehicles/availability.php",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vehicle_id: vehicleId,
          start: startStr,
          end: endStr,
        }),
      }
    )
      .then((res) => res.json())
      .then((data) => {
        if (!data || data.error) return;

        // Prefer explicit unavailable_dates; fall back to days summary
        const unavailableFromField = Array.isArray(data.unavailable_dates)
          ? data.unavailable_dates
          : [];
        const unavailableFromSummary = Array.isArray(data.days)
          ? data.days.filter((d) => d.available === false).map((d) => d.date)
          : [];

        const disabledDates = Array.from(
          new Set([...unavailableFromField, ...unavailableFromSummary])
        );

        setRequisition((prev) => {
          const updated = structuredClone(prev);
          const vehicle = updated.vehicles[vehicleIndex];
          if (!vehicle) return prev;

          vehicle.disabledDates = disabledDates;
          return updated;
        });
      })
      .catch(() => {
        // silently ignore for now; UI will just not disable any dates
      });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      user_id: user?.id,
      purpose: requisition.purpose,
      totalCost: requisition.totalCost,
      vehicles: requisition.vehicles
        .filter((v) => v.vehicleType && v.dates?.length > 0)
        .map((v) => ({
          vehicle_id: v.vehicleType,
          booked_days: v.dates,
          estimatedCost: v.estimatedCost,
        })),
    };

    console.log("payload:", payload);

    const res = await fetch(
      "http://localhost/tdap-bp-cars-backend/api/bookings/store.php",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );

    const result = await res.json();
    console.log("result:", result);

    if (result?.booking_id) router.push(`/qoute?id=${result.booking_id}`);
    else alert("Error submitting requisition");
  };

  const canSubmit =
    requisition.sopAccepted &&
    requisition.purpose.trim() !== "" &&
    requisition.vehicles.some((v) => v.vehicleType && v.dates?.length > 0);

  const toggleVehicleDay = (vehicleIndex, jsDate) => {
    if (!jsDate) return;
    const dateStr = formatDateLocal(jsDate);

    setRequisition((prev) => {
      const updated = structuredClone(prev);
      const vehicle = updated.vehicles[vehicleIndex];
      if (!vehicle) return prev;

      const current = Array.isArray(vehicle.dates) ? vehicle.dates : [];
      const exists = current.includes(dateStr);
      const next = exists
        ? current.filter((d) => d !== dateStr)
        : [...current, dateStr];

      vehicle.dates = next;
      updated.vehicles[vehicleIndex] = deriveVehicle(vehicle);
      updated.totalCost = calculateTotalCost(updated.vehicles);
      return updated;
    });
  };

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
              required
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

                <div className="mt-3 grid gap-3 md:grid-cols-3">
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
                      onChange={(e) => {
                        const newType = e.target.value;
                        handleChange(`vehicles.${i}.vehicleType`, newType);
                        if (newType) {
                          loadVehicleAvailability(i, newType);
                        }
                      }}
                      className="rounded-md border border-gray-300 bg-white px-2 py-2 text-sm text-gray-900 shadow-sm focus:border-blue-900 focus:outline-none focus:ring-1 focus:ring-blue-900"
                    >
                      <option value="">Select vehicle</option>
                      {getAvailableVehicleOptions(i).map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    {v.vehicleType &&
                      (() => {
                        const selectedVehicle = vehicleOptions.find(
                          (opt) => opt.value === v.vehicleType
                        );
                        if (!selectedVehicle) return null;
                        return (
                          <div className="mt-2 space-y-1 text-xs text-gray-700">
                            <p>
                              <span className="font-semibold">Daily Rent:</span>{" "}
                              {selectedVehicle.daily_rent
                                ? `${Number(
                                  selectedVehicle.daily_rent
                                ).toLocaleString()} PKR/12 hours`
                                : "N/A"}
                            </p>
                            <p>
                              <span className="font-semibold">
                                Late Charges:
                              </span>{" "}
                              {selectedVehicle.late_charges
                                ? `${Number(
                                  selectedVehicle.late_charges
                                ).toLocaleString()} PKR/hour`
                                : "N/A"}
                            </p>
                          </div>
                        );
                      })()}
                  </div>
                  <div className="w-full flex flex-col gap-1">
                    <label className="text-sm font-medium text-gray-900">
                      Select Days (click each required day)
                    </label>
                    <DatePicker
                      key={`datepicker-${v.id}-${Array.isArray(v.dates)
                        ? [...v.dates].sort().join(",")
                        : ""
                        }`}
                      inline
                      selected={null}
                      openToDate={
                        Array.isArray(v.dates) && v.dates.length > 0
                          ? (() => {
                            const sorted = [...v.dates].sort();
                            const d = parseDateLocal(
                              sorted[sorted.length - 1]
                            );
                            d.setHours(0, 0, 0, 0);
                            return d;
                          })()
                          : undefined
                      }
                      onChange={(date) => toggleVehicleDay(i, date)}
                      dayClassName={(date) => {
                        if (!Array.isArray(v.dates) || v.dates.length === 0) {
                          return undefined;
                        }
                        const dateStr = formatDateLocal(date);
                        return v.dates.includes(dateStr) ? "react-datepicker__day--highlighted" : undefined;
                      }}
                      disabled={!v.vehicleType}
                      // Disable past days, today, and backend-unavailable days,
                      // and block all dates when no vehicle is selected
                      filterDate={(day) => {
                        if (!v.vehicleType) return false;

                        const candidate = formatDateLocal(day);
                        const todayStr = formatDateLocal(new Date());

                        if (candidate <= todayStr) return false;

                        if (
                          v.disabledDates &&
                          v.disabledDates.includes(candidate)
                        ) {
                          return false;
                        }

                        return true;
                      }}
                    />
                    <p className="mt-1 text-xs text-gray-600">
                      Only the days you click will be requested; unavailable
                      days can be disabled from the backend later.
                    </p>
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
                      {v.estimatedCost} PKR
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </section>

          {/* SOP */}
          <section className="rounded-lg border border-gray-200 bg-white p-5 md:p-6">
            <h2 className="mb-3 text-lg font-semibold text-gray-900">Note</h2>
            <ol className="list-[upper-alpha] list-inside text-sm text-gray-700 ps-4">
              <li className="mb-2 text-sm text-gray-700 font-medium">
                Fuel, Staff / Drivers&apos; food will be borne by the Clients.
              </li>
              <li className="mb-2 text-sm text-gray-700 font-medium">
                Vehicles will be used within a City.
              </li>
              <li className="mb-2 text-sm text-gray-700 font-medium">
                Above quoted rates are for 12 hours per day, after that
                additional hours:
                <ul className="list-disc list-inside text-sm text-gray-700 ps-4">
                  {requisition.vehicles
                    .filter((veh) => veh.vehicleType)
                    .map((veh) => {
                      const selectedVehicle = vehicleOptions.find(
                        (opt) => opt.value === veh.vehicleType
                      );
                      if (!selectedVehicle) return null;
                      // console.log("selectedVehicle: ", selectedVehicle);
                      return (
                        <li
                          key={selectedVehicle.value}
                          className="mb-2 text-sm text-gray-700 font-medium"
                        >
                          Rs {selectedVehicle.late_charges} per hour for{" "}
                          {selectedVehicle.label}.
                        </li>
                      );
                    })}
                </ul>
              </li>
            </ol>
            <p className="mb-2 text-sm text-gray-700">
              The applicant undertakes to comply with all approved &nbsp;
              <a
                href="https://tdap.gov.pk/wp-content/uploads/2025/12/POLICY-FOR-RENTAL-UTLIZATION-OF-BULLETPROOF-VEHICLES-TOYOTA-FORTUNER-COASTER-29-SEATER-1.pdf"
                target="_blank"
                className="text-blue-900 underline"
              >
                Standard Operating Procedures (SOPs)
              </a>{" "}
              for use of TDAP's bulletproof vehicles.
            </p>
            <label className="flex items-start gap-2 text-sm text-gray-900">
              <input
                type="checkbox"
                className="mt-1 h-4 w-4 rounded border-gray-300 text-blue-900 focus:ring-blue-900"
                checked={requisition.sopAccepted}
                onChange={(e) => handleChange("sopAccepted", e.target.checked)}
              />
              <span>
                I have read and understood the SOPs governing the use of TDAP's
                bulletproof vehicles and agree to abide by them.
              </span>
            </label>
          </section>

          {/* Actions */}
          <section className="flex flex-col gap-2 rounded-lg border border-gray-200 bg-white p-4 md:flex-row md:items-center md:justify-between">
            <p className="text-xs text-gray-600">
              On submission, this information will be used to generate a price
              quotation.
            </p>
            <div className="flex justify-end gap-2">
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
