'use client'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface CategoryChipProps {
  label: string
  active?: boolean
  onClick?: () => void
}

export const CategoryChip = ({ label, active, onClick }: CategoryChipProps) => {
  return (
    <motion.button
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={cn(
        "rounded-full px-4 py-2 text-sm font-semibold whitespace-nowrap transition-colors shadow-sm",
        active 
          ? "bg-primary text-white" 
          : "bg-white text-text-secondary border border-border hover:bg-gray-50 hover:text-text-primary"
      )}
    >
      {label}
    </motion.button>
  )
}