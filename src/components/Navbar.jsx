"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <nav className="flex items-center justify-between bg-blue-900 p-3 text-white">
      <Link href="/">TDAP Bullet Proof Vehicles</Link>

      {user ? (
        <div className="flex gap-4 items-center">
          <span>Hello, {user.name}</span>
          <button
            className="border px-3 py-1 rounded"
            onClick={logout}
          >
            Logout
          </button>
        </div>
      ) : (
        <Link href="/login">Login</Link>
      )}
    </nav>
  );
}
