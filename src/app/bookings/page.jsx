"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

export default function BookingsPage() {
  const { user, loading } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loadingBookings, setLoadingBookings] = useState(true);

  useEffect(() => {
    if (!user) return;

    async function fetchBookings() {
      try {
        const res = await fetch(
          `http://localhost/tdap-bp-cars-backend/api/bookings/index.php?user_id=${user.id}`
        );
        const data = await res.json();
        setBookings(data.booking || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingBookings(false);
      }
    }

    fetchBookings();
  }, [user, loading, loadingBookings]);

  if (loadingBookings) return <p className="p-6">Loading bookings...</p>;

  return (
    <div className="max-w-3xl mx-auto py-10">
      <h1 className="text-2xl font-bold mb-6">My Bookings</h1>

      {bookings.length === 0 ? (
        <p>No bookings yet.</p>
      ) : (
        <ul className="space-y-5">
          {bookings.map((b) => (
            <li
              key={b.id}
              className="border rounded p-4 shadow-sm hover:shadow-md"
            >
              <div className="flex justify-between">
                <div>
                  <p className="font-semibold">
                    Booking #{b.id} — {b.purpose}
                  </p>
                  <p>
                    Status: <span className="font-medium">{b.status}</span>
                  </p>
                  <p>Total Cost: PKR {b.total_cost}</p>
                </div>
                <Link
                  href={`/bookings/${b.id}`}
                  className="text-blue-600 hover:underline self-center"
                >
                  View Details →
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
