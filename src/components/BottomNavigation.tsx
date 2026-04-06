'use client'
import { Home, Package, Heart, User } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { motion } from 'framer-motion'
import { useStore } from '@/lib/store'

export const BottomNavigation = () => {
  const pathname = usePathname()
  const favorites = useStore(state => state.favorites)
  
  // Hide bottom navigation on specific pages
  const hiddenRoutes = ['/checkout', '/cart', '/product']
  const isHidden = pathname && hiddenRoutes.some(route => pathname.startsWith(route))
  if (isHidden) return null
  
  const navItems = [
    { label: 'Home', icon: Home, href: '/' },
    { label: 'Orders', icon: Package, href: '/orders' },
    { label: 'Favorites', icon: Heart, href: '/favorites', badge: favorites.length },
    { label: 'Profile', icon: User, href: '/profile' }
  ]

  return (
    <nav className="fixed bottom-0 w-full z-50 bg-white/90 backdrop-blur-md border-t border-gray-100 lg:hidden px-6 py-4 pb-safe shadow-[0_-4px_24px_rgba(0,0,0,0.06)]">
      <ul className="flex justify-between items-center max-w-sm mx-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.href
          return (
            <li key={item.label} className="relative">
              <Link href={item.href} className="flex flex-col items-center gap-1 group">
                <div className={cn(
                  "p-2 rounded-2xl transition-all duration-300 relative",
                  isActive ? "bg-primary/10 text-primary" : "text-gray-400 group-hover:text-primary/70"
                )}>
                  {isActive && (
                    <motion.div
                      layoutId="nav-pill"
                      className="absolute inset-0 bg-primary/10 rounded-2xl -z-10"
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    />
                  )}
                  <item.icon size={24} strokeWidth={isActive ? 2.5 : 2} />
                  {(item.badge ?? 0) > 0 && (
                    <span className="absolute top-1 right-1 flex items-center justify-center min-w-[18px] h-[18px] text-[10px] font-bold text-white bg-red-500 rounded-full border-2 border-white shadow-sm -translate-y-1/2 translate-x-1/2">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span className={cn(
                  "text-[10px] font-medium tracking-wide transition-colors",
                  isActive ? "text-primary" : "text-gray-400"
                )}>
                  {item.label}
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}