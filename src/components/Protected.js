"use client";

import { useAuth } from "@/context/AuthContext";
import { useRouter, usePathname } from "next/navigation";
import { useEffect } from "react";

export default function Protected({ children }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  useEffect(() => {
    console.log("pathname: ", pathname);
    console.log("user: ", user);
    console.log("loading: ", loading);
    if (!loading && !user) {
      router.replace("/login");
    }else if (user && (pathname === "/login" || pathname === "/signup")) {
      router.replace("/");
    }
  }, [loading, user, router, pathname]);

  if (loading) return <p>Loading...</p>;
  if (!user) return null;

  return children;
}
