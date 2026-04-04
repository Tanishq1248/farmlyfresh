"use client"

import { Home, Search, Heart, User, Settings, ShoppingBag } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { useStore } from '@/lib/store'

export const Sidebar = () => {
  const pathname = usePathname()
  const user = useStore(state => state.user)
  const openAuthDialog = useStore(state => state.openAuthDialog)

  const navItems = [
    { label: 'Home', icon: Home, href: '/' },
    { label: 'Orders', icon: ShoppingBag, href: '/orders' },
    { label: 'Saved Items', icon: Heart, href: '/favorites' },
    { label: 'Profile', icon: User, href: '/profile' },
    { label: 'Settings', icon: Settings, href: '/profile/settings' }
  ]

  return (
    <aside className="hidden lg:flex flex-col w-64 h-screen fixed left-0 top-0 bg-white border-r border-gray-100 shadow-sm z-40 py-8 px-6">
      <div className="flex items-center gap-3 px-2 mb-10">
        <div className="w-10 h-10 bg-primary/20 rounded-xl flex items-center justify-center -rotate-6 shadow-sm">
          <ShoppingBag className="text-primary stroke-[2.5px] rotate-6" size={24} />
        </div>
        <span className="text-xl font-bold tracking-tight text-text-primary">FarmFresh</span>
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

        <div className="px-4 py-4 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 text-primary-dark">
          <p className="text-sm font-bold mb-1">Go Premium</p>
          <p className="text-xs opacity-80 mb-3 leading-relaxed font-medium">Free delivery on all organic goods.</p>
          <button className="text-xs bg-white text-primary font-bold px-3 py-1.5 rounded-lg shadow-sm w-fit transition-transform hover:scale-105 active:scale-95">Upgrade</button>
        </div>
      </div>
    </aside>
  )
}