import { cn } from "@/lib/utils"
import { forwardRef, HTMLAttributes } from "react"
import { motion, HTMLMotionProps } from "framer-motion"

export const Card = forwardRef<HTMLDivElement, HTMLMotionProps<"div">>(
  ({ className, ...props }, ref) => {
    return (
      <motion.div
        ref={ref}
        className={cn("rounded-2xl border border-border bg-card shadow-sm text-text-primary overflow-hidden", className)}
        {...props}
      />
    )
  }
)
Card.displayName = "Card"
