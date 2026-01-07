"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

const AdminContext = createContext(null);

export function AdminProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  // load admin on page load (persistent login)
  useEffect(() => {
    async function loadAdmin() {
      try {
        const data = await apiFetch("/auth/admin/me.php");
        console.log("Admin data: ", data);
        if (data.loggedIn && data.admin) {
          setAdmin(data.admin);
        } else {
          // Explicitly set admin to null if not logged in
          setAdmin(null);
        }
      } catch (err) {
        console.error("Failed to load admin:", err);
        // On error, assume not logged in
        setAdmin(null);
      } finally {
        // Always set loading to false after check completes
        setLoading(false);
      }
    }
    loadAdmin();
  }, []);

  const login = (admin) => setAdmin(admin);
  const logout = async () => {
    try {
      await apiFetch("/auth/admin/logout.php", { method: "POST" });
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      setAdmin(null);
    }
  };

  return (
    <AdminContext.Provider value={{ admin, loading, login, logout }}>
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const context = useContext(AdminContext);
  return context;
}
