"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/context/AuthContext";
import { applicantSchema } from "@/lib/utils";

export default function SignupPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [form, setForm] = useState({
    organization: "",
    full_name: "",
    email: "",
    password: "",
  });
  useEffect(() => {
    console.log("user: ", user);
    if (user) {
      router.replace("/");
    }
  }, [user, router]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    try {
      const res = await fetch(
        `http://localhost/tdap-bp-cars-backend/api/auth/signup.php`,
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        }
      );

      const data = await res.json();

      if (data.error) throw new Error(data.error);

      alert("Signup successful! Please login.");
      router.push("/login");
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <div className="max-w-7xl rounded-lg border bg-white p-6 shadow-sm">
        <h1 className="mb-4 text-center text-xl font-bold text-gray-900">
          Applicant Signup
        </h1>

        {errorMsg && (
          <p className="mb-2 rounded bg-red-100 px-3 py-2 text-red-600 text-sm">
            {errorMsg}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {Object.entries(applicantSchema).map(([key, config]) => (
            <div className="flex flex-col gap-1" key={key}>
              <label className="text-sm font-medium text-gray-900">
                {config.label}
              </label>
              <input
                name={key}
                type={config.type === "password" ? "password" : "text"}
                required
                className="rounded-md border px-3 py-2 text-sm shadow-sm"
                value={form[key]}
                onChange={(e) => handleChange(key, e.target.value)}
              />
            </div>
          ))}

          <Button disabled={loading} type="submit" className="mt-2 w-full">
            {loading ? "Creating Account..." : "Create Account"}
          </Button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-medium text-blue-900 hover:text-blue-800 hover:underline"
            >
              Login
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
