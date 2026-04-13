'use client'

import { useEffect } from 'react'
import { useStore } from '@/lib/store'
import { Product } from '@/lib/store'

export function StoreInitializer({ products }: { products: Product[] }) {
  const setProducts = useStore(state => state.setProducts)
  
  useEffect(() => {
    setProducts(products)
  }, [products, setProducts])
  
  return null
}
