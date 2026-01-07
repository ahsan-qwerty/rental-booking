"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { useAdmin } from "@/context/AdminContext";

export default function AdminLoginPage() {
  const router = useRouter();
  const { admin, login, loading: authLoading } = useAdmin();
  const [form, setForm] = useState({ email: "", password: "" });
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  // Redirect if already logged in
  useEffect(() => {
    if (admin && !authLoading) {
      router.replace("/admin/bookings");
    }
  }, [admin, authLoading, router]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    try {
      const res = await fetch(
        "http://localhost/tdap-bp-cars-backend/api/auth/admin/login.php",
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        }
      );

      const data = await res.json();
      console.log("Login response:", { status: res.status, data });

      if (!res.ok) {
        // Handle different error status codes
        const errorMessage = data.error || data.message || "Login failed";
        throw new Error(errorMessage);
      }

      // Check if admin data is present
      if (!data.admin) {
        throw new Error("No admin data received from server");
      }

      // Store admin data in context
      login(data.admin);
      router.push("/admin/bookings");
    } catch (err) {
      console.error("Login error:", err);
      setErrorMsg(err.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <h1 className="mb-1 text-center text-xl font-bold text-gray-900">
          Admin Login
        </h1>
        <p className="mb-6 text-center text-xs text-gray-600">
          Restricted to authorized TDAP officers.
        </p>

        {errorMsg && (
          <div className="mb-4 rounded-md bg-red-50 border border-red-200 p-3">
            <p className="text-sm text-red-800">{errorMsg}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex flex-col gap-1">
            <label
              htmlFor="email"
              className="text-sm font-medium text-gray-900"
            >
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              className="rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 shadow-sm focus:border-blue-900 focus:outline-none focus:ring-1 focus:ring-blue-900"
              value={form.email}
              onChange={handleChange}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="password"
              className="text-sm font-medium text-gray-900"
            >
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              className="rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 shadow-sm focus:border-blue-900 focus:outline-none focus:ring-1 focus:ring-blue-900"
              value={form.password}
              onChange={handleChange}
            />
          </div>

          <Button
            type="submit"
            disabled={loading || authLoading}
            className="mt-2 w-full"
          >
            {loading ? "Logging in..." : "Login as Admin"}
          </Button>
        </form>
      </div>
    </main>
  );
}
