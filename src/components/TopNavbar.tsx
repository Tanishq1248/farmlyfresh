"use client"

import { SearchBar } from './SearchBar'
import { Bell, MapPin, ShoppingCart, LogIn } from 'lucide-react'
import Link from 'next/link'
import { useStore } from '@/lib/store'

export const TopNavbar = () => {
  const items = useStore(state => state.items)
  const cartCount = items.reduce((acc, item) => acc + item.quantity, 0)
  const user = useStore(state => state.user)
  const openAuthDialog = useStore(state => state.openAuthDialog)
  const userLocation = useStore(state => state.userLocation)

  // Use up to 3 words
  const locationString = userLocation || 'Kalepadal , Hadapsar'
  const displayLocation = locationString.split(',').join(' ').split(' ').filter(Boolean).slice(0, 3).join(' ') || 'Kalepadal'

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-gray-100 px-4 py-3 lg:px-8 lg:py-5 flex flex-col gap-4 shadow-[0_4px_24px_rgba(0,0,0,0.02)]">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary/20 rounded-2xl flex lg:hidden items-center justify-center shadow-sm">
             <MapPin className="text-primary stroke-2" size={20} />
          </div>
          <div>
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
                        const { suburb, city_district, city, town, village } = data.address;
                        const parts = [suburb || city_district, city || town || village].filter(Boolean);
                        useStore.getState().setUserLocation(parts.length > 0 ? parts.join(', ') : (data.display_name?.split(',')[0] || 'Unknown'));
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
        </div>

        <div className="flex items-center gap-3">
          {!user && (
            <button 
              onClick={() => openAuthDialog('signin')}
              className="flex items-center gap-1.5 sm:gap-2 bg-primary/10 text-primary hover:bg-primary/20 px-3 py-2 sm:px-4 rounded-xl sm:rounded-2xl font-bold text-xs transition-colors focus:outline-none"
            >
              <LogIn size={16} strokeWidth={2.5}/>
              <span className="hidden sm:inline">Log In</span>
            </button>
          )}

          <button className="relative p-2.5 rounded-2xl bg-gray-50 text-text-secondary hover:bg-gray-100 hover:text-text-primary transition-colors focus:outline-none focus:ring-2 focus:ring-primary/20">
            <Bell size={22} strokeWidth={2}/>
            <span className="absolute top-2 right-2.5 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>
          </button>
          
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