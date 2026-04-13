"use client"

import { SearchBar } from './SearchBar'
import { Bell, MapPin, ShoppingCart, LogIn, ShoppingBag, Menu } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'
import { useStore } from '@/lib/store'

export const TopNavbar = () => {
  const items = useStore(state => state.items)
  const cartCount = items.reduce((acc, item) => acc + item.quantity, 0)
  const user = useStore(state => state.user)
  const openAuthDialog = useStore(state => state.openAuthDialog)
  const userLocation = useStore(state => state.userLocation)
  const setIsSidebarOpen = useStore(state => state.setIsSidebarOpen)

  const displayLocation = userLocation || 'Kalepadal, Hadapsar'

  return (
    <header className="sticky top-0 z-40 bg-gradient-to-r from-primary/10 via-white/80 to-primary/5 backdrop-blur-md border-b border-white/20 px-4 py-3 lg:px-8 lg:py-5 flex flex-col gap-4 shadow-[0_4px_24px_rgba(0,0,0,0.02)]">
      <div className="flex items-center justify-between relative">
        {/* Left: Menu & Logo */}
        <div className="flex items-center gap-2 sm:gap-3 relative z-10 w-auto">
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="hidden lg:block p-2 -ml-2 rounded-xl text-text-secondary hover:bg-white/50 hover:text-primary transition-colors focus:outline-none"
            aria-label="Open menu"
          >
            <Menu size={24} strokeWidth={2} />
          </button>
          <Link href="/" className="flex items-center gap-2 sm:gap-3">
            <div className="relative w-14 h-14 sm:w-16 sm:h-16 shrink-0 flex mix-blend-multiply">
              <Image src="/logo.png" alt="VedikaVegetable Logo" fill className="object-contain" sizes="64px" />
            </div>
            <span className="text-xl font-bold tracking-tight text-text-primary hidden sm:block">Vedika vegetables</span>
          </Link>
        </div>

        {/* Middle: Location Dropdown */}
        <div className="absolute left-1/2 -translate-x-1/2 flex flex-col items-center justify-center pointer-events-auto">
          <p className="text-[11px] font-medium text-text-secondary uppercase tracking-wider mb-0.5">Delivery to</p>
          <div className="flex items-center gap-1 cursor-pointer group" onClick={() => {
              if (typeof window !== 'undefined' && 'geolocation' in navigator) {
                navigator.geolocation.getCurrentPosition(
                  async (pos) => {
                    try {
                      const { latitude, longitude } = pos.coords;
                      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`);
                      const data = await res.json();
                      if (data && data.address) {
                        const { amenity, road, neighbourhood, suburb, city, town, village } = data.address;
                        const precisePart = amenity || road || neighbourhood || suburb;
                        const regionPart = city || town || village || data.address.city_district;
                        const exactLocation = [precisePart, regionPart].filter(Boolean).join(', ');
                        
                        useStore.getState().setUserLocation(exactLocation || (data.display_name?.split(', ').slice(0,2).join(', ')) || 'Unknown Location');
                      }
                    } catch (e) {
                      console.error(e);
                    }
                  }
                )
              }
            }}>      
              <h2 className="text-sm font-bold text-text-primary group-hover:text-primary transition-colors max-w-[12rem] truncate">{displayLocation}</h2>
              <svg 
               className="w-4 h-4 text-text-secondary group-hover:text-primary transition-all group-hover:translate-y-0.5" 
               fill="none" 
               viewBox="0 0 24 24" 
               stroke="currentColor" 
               strokeWidth={2}
               >
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-3 relative z-10">
          {!user && (
            <button 
              onClick={() => openAuthDialog('signin')}
              className="flex items-center gap-1.5 sm:gap-2 bg-primary/10 text-primary hover:bg-primary/20 px-3 py-2 sm:px-4 rounded-xl sm:rounded-2xl font-bold text-xs transition-colors focus:outline-none"
            >
              <LogIn size={16} strokeWidth={2.5}/>
              <span className="hidden sm:inline">Log In</span>
            </button>
          )}

         
          
           <Link href="/cart" className="relative p-2.5 rounded-2xl bg-gray-50 text-text-secondary hover:bg-gray-100 hover:text-text-primary transition-colors focus:outline-none focus:ring-2 focus:ring-primary/20">
            <ShoppingCart size={22} strokeWidth={2}/>
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[20px] h-5 flex items-center justify-center text-[11px] font-bold text-white bg-primary rounded-full border-2 border-white shadow-sm px-1.5 translate-y-1 -translate-x-1">
                {cartCount}
              </span>
            )}
          </Link>
        </div>
      </div>

      <div className="lg:hidden w-full">
        <SearchBar />
      </div>
    </header>
  )
}