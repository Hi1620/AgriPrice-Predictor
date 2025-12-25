"use client"

import { TrendingUp, TrendingDown, Minus } from "lucide-react"
import { motion } from "framer-motion"

interface PriceTrendIndicatorProps {
  currentPrice: number
  previousPrice?: number
  size?: "sm" | "md" | "lg"
  showPercentage?: boolean
}

export function PriceTrendIndicator({
  currentPrice,
  previousPrice,
  size = "md",
  showPercentage = false,
}: PriceTrendIndicatorProps) {
  if (!previousPrice) {
    return (
      <div className="flex items-center gap-1">
        <Minus
          className={`${size === "sm" ? "h-3 w-3" : size === "lg" ? "h-6 w-6" : "h-4 w-4"} text-muted-foreground`}
        />
        {showPercentage && <span className="text-xs text-muted-foreground">--</span>}
      </div>
    )
  }

  const change = currentPrice - previousPrice
  const percentChange = (change / previousPrice) * 100
  const isPositive = change > 0
  const isNeutral = Math.abs(percentChange) < 0.1

  const getIcon = () => {
    if (isNeutral)
      return (
        <Minus
          className={`${size === "sm" ? "h-3 w-3" : size === "lg" ? "h-6 w-6" : "h-4 w-4"} text-muted-foreground`}
        />
      )
    if (isPositive)
      return (
        <TrendingUp className={`${size === "sm" ? "h-3 w-3" : size === "lg" ? "h-6 w-6" : "h-4 w-4"} text-green-500`} />
      )
    return (
      <TrendingDown className={`${size === "sm" ? "h-3 w-3" : size === "lg" ? "h-6 w-6" : "h-4 w-4"} text-red-500`} />
    )
  }

  const getColor = () => {
    if (isNeutral) return "text-muted-foreground"
    return isPositive ? "text-green-600" : "text-red-600"
  }

  return (
    <motion.div
      className="flex items-center gap-1"
      initial={{ scale: 0.8 }}
      animate={{ scale: 1 }}
      transition={{ duration: 0.2 }}
    >
      {getIcon()}
      {showPercentage && (
        <span className={`text-xs font-medium ${getColor()}`}>
          {isPositive ? "+" : ""}
          {percentChange.toFixed(1)}%
        </span>
      )}
    </motion.div>
  )
}
