"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // load user on page load (persistent login)
  useEffect(() => {
    async function loadUser() {
      const data = await apiFetch("/auth/me.php");
      console.log("data: ", data);
      if (data.loggedIn) setUser(data.user);
      setLoading(false);
    }
    loadUser();
  }, []);

  const login = (user) => setUser(user);
  const logout = async () => {
    await apiFetch("/auth/logout.php", { method: "POST" });
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  return context;
}
