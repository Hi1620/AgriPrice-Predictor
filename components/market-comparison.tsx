"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, TrendingDown, Minus, MapPin, ArrowUpDown, Download, RefreshCw } from "lucide-react"
import { motion } from "framer-motion"

interface MarketData {
  market: string
  state: string
  district: string
  current_price: number
  previous_price: number
  price_change: number
  price_change_percent: number
  arrivals: number
  trend: "up" | "down" | "stable"
  last_updated: string
}

interface MarketComparisonProps {
  commodity: string
  selectedMarkets?: string[]
  onMarketsChange?: (markets: string[]) => void
}

const availableMarkets = [
  { id: "pune-market", name: "Pune Market", state: "Maharashtra", district: "Pune" },
  { id: "mumbai-vashi", name: "Vashi Market", state: "Maharashtra", district: "Mumbai" },
  { id: "bangalore-kr", name: "KR Market", state: "Karnataka", district: "Bangalore" },
  { id: "chennai-koyambedu", name: "Koyambedu Market", state: "Tamil Nadu", district: "Chennai" },
  { id: "delhi-azadpur", name: "Azadpur Market", state: "Delhi", district: "Delhi" },
  { id: "kolkata-sealdah", name: "Sealdah Market", state: "West Bengal", district: "Kolkata" },
  { id: "ahmedabad-jamalpur", name: "Jamalpur Market", state: "Gujarat", district: "Ahmedabad" },
]

export function MarketComparison({ commodity, selectedMarkets = [], onMarketsChange }: MarketComparisonProps) {
  const [marketData, setMarketData] = useState<MarketData[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [sortBy, setSortBy] = useState<"price" | "change" | "arrivals">("price")
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc")
  const [availableMarketsToAdd, setAvailableMarketsToAdd] = useState(availableMarkets)

  useEffect(() => {
    if (selectedMarkets.length > 0) {
      fetchMarketData()
    }
  }, [selectedMarkets, commodity])

  const fetchMarketData = async () => {
    setIsLoading(true)
    try {
      // Mock market data generation
      const mockData: MarketData[] = selectedMarkets
        .map((marketId) => {
          const market = availableMarkets.find((m) => m.id === marketId)
          if (!market) return null

          const basePrice = 2000 + Math.random() * 1500
          const priceChange = (Math.random() - 0.5) * 200
          const previousPrice = basePrice - priceChange

          return {
            market: market.name,
            state: market.state,
            district: market.district,
            current_price: Math.round(basePrice),
            previous_price: Math.round(previousPrice),
            price_change: Math.round(priceChange),
            price_change_percent: Math.round((priceChange / previousPrice) * 100 * 100) / 100,
            arrivals: Math.floor(Math.random() * 500) + 100,
            trend: priceChange > 10 ? "up" : priceChange < -10 ? "down" : "stable",
            last_updated: new Date().toISOString(),
          }
        })
        .filter(Boolean) as MarketData[]

      setMarketData(mockData)
    } catch (error) {
      console.error("Failed to fetch market data:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const addMarket = (marketId: string) => {
    if (!selectedMarkets.includes(marketId)) {
      const newMarkets = [...selectedMarkets, marketId]
      onMarketsChange?.(newMarkets)
    }
  }

  const removeMarket = (marketId: string) => {
    const market = availableMarkets.find((m) => m.name === marketId)
    if (market) {
      const newMarkets = selectedMarkets.filter((id) => id !== market.id)
      onMarketsChange?.(newMarkets)
    }
  }

  const sortedData = [...marketData].sort((a, b) => {
    let aValue: number, bValue: number

    switch (sortBy) {
      case "price":
        aValue = a.current_price
        bValue = b.current_price
        break
      case "change":
        aValue = a.price_change_percent
        bValue = b.price_change_percent
        break
      case "arrivals":
        aValue = a.arrivals
        bValue = b.arrivals
        break
      default:
        return 0
    }

    return sortOrder === "asc" ? aValue - bValue : bValue - aValue
  })

  const getTrendIcon = (trend: string, change: number) => {
    if (trend === "up" || change > 0) {
      return <TrendingUp className="h-4 w-4 text-green-600" />
    } else if (trend === "down" || change < 0) {
      return <TrendingDown className="h-4 w-4 text-red-600" />
    }
    return <Minus className="h-4 w-4 text-gray-500" />
  }

  const exportToCSV = () => {
    const headers = [
      "Market",
      "State",
      "District",
      "Current Price (₹)",
      "Previous Price (₹)",
      "Change (₹)",
      "Change (%)",
      "Arrivals (Qtl)",
      "Trend",
    ]
    const csvData = [
      headers.join(","),
      ...sortedData.map((row) =>
        [
          row.market,
          row.state,
          row.district,
          row.current_price,
          row.previous_price,
          row.price_change,
          row.price_change_percent,
          row.arrivals,
          row.trend,
        ].join(","),
      ),
    ].join("\n")

    const blob = new Blob([csvData], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `${commodity}-market-comparison-${new Date().toISOString().split("T")[0]}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    window.URL.revokeObjectURL(url)
  }

  return (
    <Card className="h-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            Market Comparison - {commodity}
          </CardTitle>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={fetchMarketData}
              disabled={isLoading || selectedMarkets.length === 0}
            >
              <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
            </Button>
            <Button variant="outline" size="sm" onClick={exportToCSV} disabled={marketData.length === 0}>
              <Download className="h-4 w-4" />
              CSV
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Market Selection */}
        <div className="flex flex-wrap gap-2">
          <Select onValueChange={addMarket}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Add market to compare" />
            </SelectTrigger>
            <SelectContent>
              {availableMarkets
                .filter((market) => !selectedMarkets.includes(market.id))
                .map((market) => (
                  <SelectItem key={market.id} value={market.id}>
                    {market.name} ({market.state})
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        </div>

        {/* Selected Markets */}
        {selectedMarkets.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {selectedMarkets.map((marketId) => {
              const market = availableMarkets.find((m) => m.id === marketId)
              return market ? (
                <Badge
                  key={marketId}
                  variant="secondary"
                  className="cursor-pointer hover:bg-destructive hover:text-destructive-foreground"
                  onClick={() => removeMarket(market.name)}
                >
                  {market.name} ×
                </Badge>
              ) : null
            })}
          </div>
        )}

        {/* Sorting Controls */}
        {marketData.length > 1 && (
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Sort by:</span>
              <Select value={sortBy} onValueChange={(value: any) => setSortBy(value)}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="price">Price</SelectItem>
                  <SelectItem value="change">Change</SelectItem>
                  <SelectItem value="arrivals">Arrivals</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}>
              <ArrowUpDown className="h-4 w-4" />
              {sortOrder === "asc" ? "Ascending" : "Descending"}
            </Button>
          </div>
        )}

        {/* Market Data Table */}
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="h-16 bg-muted rounded-lg"></div>
              </div>
            ))}
          </div>
        ) : marketData.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <MapPin className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Select markets to compare prices</p>
          </div>
        ) : (
          <div className="space-y-3">
            {sortedData.map((market, index) => (
              <motion.div
                key={market.market}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                className="p-4 border rounded-lg hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-semibold">{market.market}</h4>
                      <Badge variant="outline" className="text-xs">
                        {market.state}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{market.district}</p>
                  </div>

                  <div className="text-right">
                    <div className="text-2xl font-bold text-primary">₹{market.current_price.toLocaleString()}</div>
                    <div className="flex items-center gap-1 justify-end">
                      {getTrendIcon(market.trend, market.price_change)}
                      <span
                        className={`text-sm font-medium ${
                          market.price_change > 0
                            ? "text-green-600"
                            : market.price_change < 0
                              ? "text-red-600"
                              : "text-gray-500"
                        }`}
                      >
                        {market.price_change > 0 ? "+" : ""}
                        {market.price_change_percent.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex justify-between items-center mt-3 pt-3 border-t text-sm text-muted-foreground">
                  <span>Arrivals: {market.arrivals} Qtl</span>
                  <span>
                    ₹{market.price_change > 0 ? "+" : ""}
                    {market.price_change}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
