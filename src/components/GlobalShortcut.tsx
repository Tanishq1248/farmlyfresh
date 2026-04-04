"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export function GlobalShortcut() {
  const router = useRouter();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Shortcut: Ctrl + Shift + A (Requires both Ctrl and Shift, plus A)
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "a") {
        e.preventDefault();
        
        // Using native prompt for secure password entry simulation without extra UI weight
        const password = window.prompt("Enter Admin Password to access Dashboard:");
        
        // Simple hardcoded password for now. You can change this to an env variable later.
        if (password === "admin123") {
          sessionStorage.setItem("adminAuth", "true");
          router.push("/admin/dashboard");
        } else if (password !== null) {
          alert("Incorrect admin password.");
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [router]);

  return null;
}
