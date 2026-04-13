'use client'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Heart, Plus } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { Product, useStore } from '@/lib/store'
import { formatQuantity } from '@/lib/utils'

export const ProductCard = ({ product }: { product: Product }) => {
  const toggleFavorite = useStore(state => state.toggleFavorite)
  const isFavorite = useStore(state => state.favorites.includes(product.id))
  const addItem = useStore(state => state.addItem)

  // Calculate discount percentage based on provided originalPrice
  const originalPrice = product.originalPrice && product.originalPrice > product.price 
    ? product.originalPrice 
    : product.price;

  const discountPercent = originalPrice > product.price 
    ? Math.round(((originalPrice - product.price) / originalPrice) * 100) 
    : 0;

  return (
    <Card className="flex flex-col relative group transition-all duration-300 hover:shadow-md hover:-translate-y-1 border border-gray-100 overflow-hidden bg-white rounded-2xl w-full h-full p-0">
      
      <button 
        onClick={(e) => {
          e.preventDefault()
          toggleFavorite(product.id)
        }} 
        className="absolute top-3 right-3 z-10 p-2 rounded-full bg-white/80 backdrop-blur-md shadow-sm hover:scale-110 active:scale-95 transition-all text-gray-400 hover:text-red-500"
      >
        <Heart size={16} fill={isFavorite ? "currentColor" : "none"} className={isFavorite ? "text-red-500" : ""} />
      </button>

      {/* Save Label - Only show if there is a discount */}
      {discountPercent > 0 && (
        <div 
          className="absolute top-3 left-3 bg-[#ee4448] text-white flex items-center justify-center z-10 px-2.5 py-0.5 rounded-md font-extrabold tracking-wide shadow-[0_4px_8px_rgba(238,68,72,0.3)]"
        >
          <span className="text-[13px] leading-tight">Save {discountPercent}%</span>
        </div>
      )}

      {/* Image Container */}
      <Link href={`/product/${product.id}`} className="block relative h-48 w-full bg-[#f4f2ee] overflow-hidden rounded-t-2xl">
         <Image
           src={product.imageUrl || '/placeholder.png'}
           alt={product.name || 'Product'}
           fill
           unoptimized
           className="object-cover group-hover:scale-105 transition-transform duration-500"
           sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"       
        />
      </Link>

      {/* Card Content exactly like image */}
      <div className="flex flex-col flex-1 p-3.5 space-y-3 relative bg-white">
        <Link href={`/product/${product.id}`} className="block">
          {/* Title */}
          <h3 className="text-[15px] font-bold text-gray-900 line-clamp-2 leading-tight tracking-tight mb-1">{product.name}</h3>
          
          {/* Unit size text */}
          <p className="text-sm font-medium text-gray-500">
             {formatQuantity(product.unit, 1)}
          </p>
        </Link>
        
        {/* Bottom row aligning Price and Add Button */}
        <div className="flex items-center justify-between mt-auto pt-1 w-full">
          {/* Prices */}
          <div className="flex flex-col leading-none gap-1">
            <span className="text-[16px] font-bold text-gray-900 tracking-tight">₹{Math.round(product.price)}</span>
            {discountPercent > 0 && (
              <span className="text-[12px] font-semibold text-gray-400 relative inline-block w-fit">
                <span className="absolute inset-0 top-1/2 h-[1px] bg-red-500 transform -rotate-6"></span>
                ₹{Math.round(originalPrice)}
              </span>
            )}
          </div>

          <div className="shrink-0 flex items-center justify-end">
            {!product.inStock ? (
               <span className="text-xs font-bold text-red-500 bg-red-50 px-3 py-1.5 rounded disabled opacity-70">Sold Out</span>    
            ) : (
                <button
                  className="px-5.5 py-1.5 h-8.5 rounded-lg border border-[#1e892c] text-[#1e892c] bg-[#f8fdf9] font-bold text-[13px] uppercase tracking-wide shadow-[0_2px_4px_rgba(30,137,44,0.05)] hover:bg-[#eaf5eb] active:scale-95 transition-all text-center inline-flex items-center justify-center min-w-18.5"
                  onClick={(e: React.MouseEvent) => {
                    e.preventDefault()
                    addItem(product)
                  }}
                >
                  ADD
                </button>
            )}
          </div>
        </div>
      </div>
    </Card>
  )
}