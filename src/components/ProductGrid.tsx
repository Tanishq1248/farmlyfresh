'use client'
import { ReactNode } from 'react'

export const ProductGrid = ({ children }: { children: ReactNode }) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6 py-4">
      {children}
    </div>
  )
}