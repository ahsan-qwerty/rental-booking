"use client";

import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Sidebar from "./Sidebar";

const authPages = ["/login", "/signup", "/admin/login"];

export default function SidebarLayout({ children }) {
  const pathname = usePathname();
  const { user, loading } = useAuth();

  const shouldShowSidebar =
    !loading &&
    user &&
    !authPages.includes(pathname) &&
    !pathname?.startsWith("/admin");

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div
        className={`flex flex-1 flex-col min-w-0 transition-all ${
          shouldShowSidebar ? "ml-64" : "ml-0"
        }`}
      >
        {children}
      </div>
    </div>
  );
}
