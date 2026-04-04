"use client";

import { ReactNode, useEffect, useState } from "react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { useRouter, usePathname } from "next/navigation";

export default function AdminLayout({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // Basic frontend protection utilizing sessionStorage from GlobalShortcut
    const authStatus = sessionStorage.getItem("adminAuth");
    
    if (authStatus === "true") {
      setIsAuthenticated(true);
    } else {
      // Show password prompt immediately if someone navigates to /admin
      const password = window.prompt("Enter Admin Password to access Dashboard:");
      if (password === "admin123") {
        sessionStorage.setItem("adminAuth", "true");
        setIsAuthenticated(true);
      } else {
        alert("Access Denied");
        router.push("/");
      }
    }
  }, [router, pathname]);

  if (!isAuthenticated) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#F8F9FA]">
        <p className="text-gray-500 font-medium">Verifying credentials...</p>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[100] bg-[#F8F9FA] overflow-hidden flex font-sans">
      <AdminSidebar />
      <div className="flex-1 overflow-y-auto">
        {children}
      </div>
    </div>
  );
}
