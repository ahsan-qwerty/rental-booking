"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { AdminProvider, useAdmin } from "@/context/AdminContext";
import AdminSidebar from "@/components/AdminSidebar";

function AdminLayoutContent({ children }) {
  const { admin, loading } = useAdmin();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // Don't redirect on login page
    if (pathname === "/admin/login") return;

    // Only redirect after loading is complete and admin is not authenticated
    if (loading) return;

    // Redirect to login if not authenticated (only after loading completes)
    if (!admin) {
      router.replace("/admin/login");
    }
  }, [admin, loading, router, pathname]);

  // Show loading state while checking authentication
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-900 border-r-transparent"></div>
          <p className="mt-4 text-sm text-gray-600">
            Verifying admin access...
          </p>
        </div>
      </div>
    );
  }

  // On login page, just render children without admin sidebar/layout
  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  // Don't render children if not authenticated (after loading completes)
  if (!admin) {
    return null;
  }

  const showSidebar = !!admin;

  return (
    <div className="flex min-h-screen">
      <AdminSidebar />
      <div
        className={`flex flex-1 flex-col min-w-0 transition-all ${
          showSidebar ? "ml-64" : "ml-0"
        }`}
      >
        {children}
      </div>
    </div>
  );
}

export default function AdminLayout({ children }) {
  return (
    <AdminProvider>
      <AdminLayoutContent>{children}</AdminLayoutContent>
    </AdminProvider>
  );
}
