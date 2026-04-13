"use client"

import { Home, Search, Heart, User, Settings, ShoppingBag, X } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { useStore } from '@/lib/store'
import { useEffect } from 'react'

export const Sidebar = () => {
  const pathname = usePathname()
  const user = useStore(state => state.user)
  const openAuthDialog = useStore(state => state.openAuthDialog)
  const isSidebarOpen = useStore(state => state.isSidebarOpen)
  const setIsSidebarOpen = useStore(state => state.setIsSidebarOpen)

  // Close sidebar on navigation (mobile)
  useEffect(() => {
    setIsSidebarOpen(false)
  }, [pathname, setIsSidebarOpen])

  const navItems = [
    { label: 'Home', icon: Home, href: '/' },
    { label: 'Orders', icon: ShoppingBag, href: '/orders' },
    { label: 'Saved Items', icon: Heart, href: '/favorites' },
    { label: 'Profile', icon: User, href: '/profile' },
    { label: 'Settings', icon: Settings, href: '/profile/settings' }
  ]

  return (
    <>
      {/* Backdrop */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/40 z-40 transition-opacity backdrop-blur-sm"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}
      
      {/* Sidebar Drawer */}
      <aside className={cn(
        "flex flex-col w-72 h-screen fixed top-0 left-0 bg-white shadow-2xl z-50 py-8 px-6 transition-transform duration-300 ease-in-out",
        isSidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex items-center justify-between mb-10 px-2">
          <div className="flex items-center gap-3">
            <div className="relative w-14 h-14 shrink-0 mix-blend-multiply">
              <Image src="/logo.png" alt="VedikaVegetable Logo" fill className="object-contain" sizes="56px" />
            </div>
            <span className="text-xl font-bold tracking-tight text-text-primary">Vedika vegetables</span>
          </div>
          <button 
            onClick={() => setIsSidebarOpen(false)}
            className="p-1.5 text-text-secondary hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={20} className="stroke-2" />
          </button>
        </div>
        
        <nav className="flex-1 space-y-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link 
              key={item.label} 
              href={item.href}
              className={cn(
                "flex items-center gap-4 px-4 py-3 rounded-2xl transition-all duration-200 group relative overflow-hidden",
                isActive 
                  ? "bg-primary/10 text-primary font-bold shadow-sm" 
                  : "text-text-secondary hover:bg-gray-50 hover:text-text-primary font-medium"
              )}
            >
              {isActive && (
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary rounded-r-full" />
              )}
              <item.icon 
                size={22} 
                strokeWidth={isActive ? 2.5 : 2} 
                className={isActive ? "text-primary" : "text-gray-400 group-hover:text-text-primary transition-colors"} 
              />
              {item.label}
            </Link>
          )
        })}
      </nav>

      <div className="mt-auto flex flex-col gap-4">
        {!user && (
          <div className="px-4 py-4 rounded-2xl bg-gray-50 border border-gray-100 flex flex-col gap-3">
            <p className="text-xs text-text-secondary font-medium text-center">Sign in to save your orders.</p>
            <button 
              onClick={() => openAuthDialog('signin')}
              className="w-full bg-primary hover:bg-primary-dark text-white font-bold text-sm py-2.5 rounded-xl transition-all shadow-sm active:scale-95"
            >
              Sign In / Sign Up
            </button>
          </div>
        )}

       
      </div>
    </aside>
    </>
  )
}