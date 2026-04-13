'use client'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '@/lib/store'
import { Bell, X } from 'lucide-react'
import Image from 'next/image'

export const RestockNotification = () => {
  const restockNotifications = useStore(state => state.restockNotifications)
  const products = useStore(state => state.products)
  const dismissRestockNotification = useStore(state => state.dismissRestockNotification)

  const notifiedProducts = restockNotifications
    .map(id => products.find(p => p.id === id))
    .filter(Boolean)

  if (notifiedProducts.length === 0) return null;

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] w-[90%] max-w-sm flex flex-col gap-2">
      <AnimatePresence>
        {notifiedProducts.map((product) => (
          <motion.div
            key={product!.id}
            initial={{ opacity: 0, y: -50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, y: -20 }}
            className="bg-white rounded-2xl p-3 shadow-lg border border-gray-100 flex items-center gap-3 overflow-hidden relative"
          >
            <div className="w-12 h-12 relative rounded-xl overflow-hidden bg-gray-50 flex-shrink-0">
               <Image src={product!.imageUrl} fill unoptimized className="object-cover" alt={product!.name} />
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center text-[10px] uppercase font-bold tracking-wider text-green-600 gap-1 mb-0.5">
                <Bell size={12} fill="currentColor" />
                Back in Stock
              </div>
              <p className="text-sm font-bold text-text-primary truncate">{product!.name}</p>
              <p className="text-xs text-text-secondary">Your favorite item is available now!</p>
            </div>
            
            <button 
              onClick={() => dismissRestockNotification(product!.id)}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-full transition-colors self-start"
            >
               <X size={16} />
            </button>
            <div className="absolute top-0 left-0 w-1 h-full bg-green-500" />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}