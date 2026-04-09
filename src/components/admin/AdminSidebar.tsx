"use client";

import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Users,
  BarChart2,
  Settings,
  HelpCircle,
  LogOut,
  Menu,
  X,
  Tag
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";

export function AdminSidebar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  const mainNav = [
    { name: "Dashboard", icon: LayoutDashboard, href: "/admin/dashboard" },
    { name: "Orders", icon: ShoppingCart, href: "/admin" },
    { name: "Inventory", icon: Package, href: "/admin/inventory" },
    { name: "Offers", icon: Tag, href: "/admin/offers" },
    { name: "Reports & Analytics", icon: BarChart2, href: "/admin/reports" },
  ];

  const otherNav = [
    { name: "Settings", icon: Settings, href: "#" },
    { name: "Help/Support", icon: HelpCircle, href: "#" },
    { name: "Logout", icon: LogOut, href: "/" },
  ];

  return (
    <>
      {/* Mobile Toggle Button (Visible only on mobile) */}
      <button 
        onClick={() => setIsOpen(true)}
        className="lg:hidden fixed bottom-6 right-6 z-[110] p-4 bg-primary text-white rounded-full shadow-lg hover:bg-primary-dark transition-colors active:scale-95"
      >
        <Menu size={24} strokeWidth={2.5}/>
      </button>

      {/* Backdrop overlay for mobile */}
      {isOpen && (
        <div 
          onClick={() => setIsOpen(false)} 
          className="lg:hidden fixed inset-0 bg-gray-900/40 backdrop-blur-[2px] z-[115]"
        />
      )}

      {/* Sidebar container */}
      <aside 
        className={`fixed lg:static top-0 left-0 h-full z-[120] w-72 lg:w-64 bg-white border-r border-[#F1F3F5] flex flex-col overflow-y-auto transform transition-transform duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] lg:translate-x-0 shadow-[4px_0_24px_rgba(0,0,0,0.04)] flex-shrink-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="p-6 pb-8 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shadow-soft">
              <Package className="text-white" size={18} strokeWidth={2.5} />
            </div>
            <span className="text-xl font-bold font-sans text-gray-900">
              FreshCart
            </span>
          </div>
          {/* Close button for mobile */}
          <button 
            onClick={() => setIsOpen(false)} 
            className="lg:hidden p-2 text-gray-400 hover:text-gray-900 bg-gray-50 rounded-full transition-colors active:scale-95"
          >
            <X size={20} strokeWidth={2.5}/>
          </button>
        </div>

        <nav className="flex-1 px-4 space-y-8">
          <div>
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 px-2">
              Main
            </h3>
            <ul className="space-y-1">
              {mainNav.map((item) => {
                const active = pathname === item.href;
                return (
                  <li key={item.name}>
                    <Link
                      href={item.href}
                      className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                        active
                          ? "bg-[#EBFBF0] text-primary"
                          : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                      }`}
                    >
                      <item.icon
                        size={18}
                        className={active ? "text-primary" : "text-gray-400"}
                        strokeWidth={active ? 2.5 : 2}
                      />
                      {item.name}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
          <div>
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 px-2">
              Other
            </h3>
            <ul className="space-y-1">
              {otherNav.map((item) => (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                  >
                    <item.icon size={18} className="text-gray-400" strokeWidth={2} />
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </nav>

        <div className="p-4 mx-4 mb-6 rounded-2xl bg-gradient-to-br from-[#E6F8EA] to-[#D4F2DE] relative overflow-hidden shadow-soft group">
          <div className="absolute right-0 top-0 w-24 h-24 bg-primary/10 rounded-full blur-xl translate-x-1/2 -translate-y-1/2 pointer-events-none" />
          <h4 className="text-sm font-bold text-gray-900 mb-1 relative z-10">
            Need Help?
          </h4>
          <p className="text-xs text-gray-600 mb-3 relative z-10 leading-relaxed font-medium pb-2">
            Contact support team
          </p>
          <button className="w-full py-2 bg-primary text-white text-xs font-bold rounded-xl shadow-sm hover:scale-105 active:scale-95 transition-all relative z-10">
            Get Support
          </button>
        </div>
      </aside>
    </>
  );
}
