"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";

export default function BookingDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();

  const [booking, setBooking] = useState(null);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;

    async function fetchBooking() {
      try {
        const res = await fetch(
          `http://localhost/tdap-bp-cars-backend/api/bookings/show.php?id=${id}`
        );
        const data = await res.json();
        console.log("Vehicle data: ", data);
        setBooking(data.booking);
        setVehicles(data.vehicles || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    fetchBooking();
  }, [id]);

  if (loading) return <p className="p-6">Loading booking...</p>;
  if (!booking) return <p className="p-6">Booking not found.</p>;

  return (
    <div className="max-w-3xl mx-auto py-10 space-y-6">
      <Link href="/bookings" className="text-blue-600 hover:underline">
        ← Back to bookings
      </Link>

      <h1 className="text-2xl font-bold">
        Booking #{booking.id} — {booking.purpose}
      </h1>

      <div className="border rounded p-4 space-y-1">
        <p>
          <strong>Status:</strong> {booking.status}
        </p>
        <p>
          <strong>Total Cost:</strong> PKR {booking.total_cost}
        </p>
        <p>
          <strong>Created At:</strong> {booking.created_at}
        </p>
      </div>

      <h2 className="text-xl font-semibold">Vehicles</h2>

      <table className="min-w-full border text-sm">
        <thead className="bg-gray-100">
          <tr>
            <th className="border p-2 text-left">Vehicle</th>
            <th className="border p-2 text-right">Daily Rent</th>
            <th className="border p-2 text-right">Days</th>
            <th className="border p-2 text-right">Total Price</th>
            <th className="border p-2 text-left">Booked Days</th>
          </tr>
        </thead>
        <tbody>
          {vehicles.map((v) => (
            <tr key={v.id}>
              <td className="border p-2">{v.vehicle_name}</td>
              <td className="border p-2 text-right">
                {Math.round(v.daily_rent).toLocaleString()}
              </td>
              <td className="border p-2 text-right">{v.total_days}</td>
              <td className="border p-2 text-right">
                {Math.round(v.total_price).toLocaleString()}
              </td>
              <td className="border p-2">{v.booked_days.join(", ")}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
