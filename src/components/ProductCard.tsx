'use client'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Heart, Plus } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { Product, useStore } from '@/lib/store'

export const ProductCard = ({ product }: { product: Product }) => {
  const toggleFavorite = useStore(state => state.toggleFavorite)
  const isFavorite = useStore(state => state.favorites.includes(product.id))
  const addItem = useStore(state => state.addItem)

  return (
    <Card className="flex flex-col relative group transition-all duration-300 hover:shadow-soft hover:-translate-y-1">
      <button 
        onClick={(e) => {
          e.preventDefault()
          toggleFavorite(product.id)
        }} 
        className="absolute top-3 right-3 z-10 p-2 rounded-full bg-white/80 backdrop-blur-md shadow-sm hover:scale-110 active:scale-95 transition-all text-gray-400 hover:text-red-500"
      >
        <Heart size={18} fill={isFavorite ? "currentColor" : "none"} className={isFavorite ? "text-red-500" : ""} />
      </button>

      <Link href={`/product/${product.id}`} className="block relative aspect-square w-full bg-gray-50 overflow-hidden p-3 sm:p-4">
         <Image
           src={product.imageUrl || '/placeholder.png'}
           alt={product.name || 'Product'}
           fill
           className="object-contain group-hover:scale-105 transition-transform duration-500 p-2 sm:p-4"
           sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"       
        />
      </Link>

      <div className="flex flex-col flex-1 p-4 gap-2">
        <Link href={`/product/${product.id}`} className="flex-1">
          <p className="text-xs text-text-secondary font-medium uppercase tracking-wider">{product.category}</p>
          <h3 className="text-sm font-semibold text-text-primary line-clamp-2 mt-1 leading-tight">{product.name}</h3>
        </Link>
        
        <div className="flex flex-col gap-3 mt-auto pt-2">        
          <p className="text-lg font-bold text-primary">${product.price.toFixed(2)}<span className="text-sm text-gray-500 font-medium"> / {product.unit || 'unit'}</span></p>
          
          <div className="flex flex-col xl:flex-row justify-between gap-2 w-full">
            {!product.inStock ? (
               <span className="w-full text-xs font-bold text-red-500 bg-red-50 px-2 flex items-center justify-center h-10 rounded-full">Out of Stock</span>    
            ) : (
              <>
                <Button
                  className="w-full xl:flex-1 rounded-full text-xs font-bold h-9 px-2"
                  variant="outline"
                  onClick={(e: React.MouseEvent) => {
                    e.preventDefault()
                    addItem(product)
                  }}
                >
                  Add
                </Button>
                <Button
                  className="w-full xl:flex-1 rounded-full text-xs font-bold h-9 bg-accent hover:bg-[#eab308] text-white px-2"
                  onClick={(e: React.MouseEvent) => {
                    e.preventDefault()
                    addItem(product)
                    window.location.href = '/checkout'
                  }}
                >
                  Buy Now
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </Card>
  )
}