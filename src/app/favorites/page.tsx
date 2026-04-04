'use client'

import { useStore } from '@/lib/store'
import { ProductCard } from '@/components/ProductCard'
import { Heart, PackageX } from 'lucide-react'
import Link from 'next/link'

export default function FavoritesPage() {
  const favorites = useStore(state => state.favorites)
  const products = useStore(state => state.products)
  
  const favoritedProducts = products.filter(product => favorites.includes(product.id))

  // Added a little developer button to test the back in stock notification logic.
  const simulateRestock = useStore(state => state.simulateRestock)

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col pt-6 lg:pt-10 pb-24 lg:pb-10">
      <div className="px-4 lg:px-8 max-w-7xl mx-auto w-full space-y-6">
        
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl lg:text-3xl font-black text-text-primary tracking-tight">Saved Items</h1>
          
          <button 
             onClick={() => simulateRestock('4')}
             className="text-xs bg-primary/10 text-primary font-bold px-3 py-1.5 rounded-lg active:scale-95 transition-transform"
          >
             Dev: Restock Avocados
          </button>
        </div>

        {favoritedProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 px-4 text-center bg-white rounded-[2xl] shadow-sm border border-gray-100">
            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
              <Heart size={32} className="text-gray-300" />
            </div>
            <h2 className="text-xl font-bold text-text-primary mb-2">No saved items yet</h2>
            <p className="text-text-secondary text-sm max-w-sm mb-6">
              Tap the heart icon on any product to save it here for later. We&apos;ll even let you know if an out of stock item becomes available again!
            </p>
            <Link 
              href="/"
              className="bg-primary text-white font-bold px-6 py-3 rounded-xl hover:bg-primary-dark transition-colors shadow-soft"
            >
              Start Browsing
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {favoritedProducts.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
