"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { TrendingUp, TrendingDown, Minus, RefreshCw } from "lucide-react"
import { apiClient, formatPrice, getCommodityIcon, type LivePrice } from "@/lib/api"

interface LivePriceTickerProps {
  selectedCommodity?: string
  selectedMarket?: string
}

export function LivePriceTicker({ selectedCommodity, selectedMarket }: LivePriceTickerProps) {
  const [livePrices, setLivePrices] = useState<LivePrice[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [currentIndex, setCurrentIndex] = useState(0)

  useEffect(() => {
    fetchLivePrices()
    const interval = setInterval(fetchLivePrices, 30000) // Refresh every 30 seconds
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    if (livePrices.length > 0) {
      const interval = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % livePrices.length)
      }, 3000) // Change every 3 seconds
      return () => clearInterval(interval)
    }
  }, [livePrices.length])

  const fetchLivePrices = async () => {
    try {
      const response = await apiClient.getLivePrices()
      setLivePrices(response.data.slice(0, 6)) // Show top 6 prices
    } catch (error) {
      console.error("Failed to fetch live prices:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const getTrendIcon = (price: number) => {
    // Mock trend calculation based on price
    const trend = Math.random() - 0.5
    if (trend > 0.1) return <TrendingUp className="h-3 w-3 text-green-500" />
    if (trend < -0.1) return <TrendingDown className="h-3 w-3 text-red-500" />
    return <Minus className="h-3 w-3 text-gray-500" />
  }

  if (isLoading || livePrices.length === 0) {
    return (
      <div className="bg-card/50 backdrop-blur-sm border rounded-lg p-3">
        <div className="flex items-center gap-2">
          <RefreshCw className="h-4 w-4 animate-spin text-muted-foreground" />
          <span className="text-sm text-muted-foreground">Loading live prices...</span>
        </div>
      </div>
    )
  }

  const currentPrice = livePrices[currentIndex]

  return (
    <div className="bg-card/50 backdrop-blur-sm border rounded-lg p-3 min-h-[60px]">
      <div className="flex items-center justify-between">
        <div className="text-xs text-muted-foreground mb-1">Live Market Prices</div>
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-xs text-green-600">Live</span>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
          className="flex items-center justify-between"
        >
          <div className="flex items-center gap-2">
            <span className="text-lg">{getCommodityIcon(currentPrice.commodity)}</span>
            <div>
              <div className="font-medium text-sm">{currentPrice.commodity}</div>
              <div className="text-xs text-muted-foreground">{currentPrice.market}</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="text-right">
              <div className="font-bold text-sm">{formatPrice(currentPrice.current_price)}</div>
              <div className="text-xs text-muted-foreground">per kg</div>
            </div>
            {getTrendIcon(currentPrice.current_price)}
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="flex justify-center mt-2 gap-1">
        {livePrices.map((_, index) => (
          <div
            key={index}
            className={`w-1.5 h-1.5 rounded-full transition-colors ${
              index === currentIndex ? "bg-primary" : "bg-muted-foreground/30"
            }`}
          />
        ))}
      </div>
    </div>
  )
}
