"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
  ReferenceLine,
} from "recharts"
import { TrendingUp, Download, Target } from "lucide-react"
import { motion } from "framer-motion"

interface PriceData {
  date: string
  historical_price?: number
  predicted_price?: number
  confidence_lower?: number
  confidence_upper?: number
  actual_price?: number
}

interface EnhancedPriceChartProps {
  data: PriceData[]
  commodity: string
  currentPrice: number
  predictionHorizon: number
}

export function EnhancedPriceChart({ data, commodity, currentPrice, predictionHorizon }: EnhancedPriceChartProps) {
  const [chartType, setChartType] = useState<"line" | "area">("area")
  const [showConfidence, setShowConfidence] = useState(true)

  // Calculate statistics
  const predictedPrices = data.filter((d) => d.predicted_price).map((d) => d.predicted_price!)
  const avgPredictedPrice = predictedPrices.reduce((sum, price) => sum + price, 0) / predictedPrices.length
  const maxPrice = Math.max(...predictedPrices, currentPrice)
  const minPrice = Math.min(...predictedPrices, currentPrice)
  const priceRange = maxPrice - minPrice
  const volatility = (priceRange / avgPredictedPrice) * 100

  // Determine trend
  const firstPredicted = predictedPrices[0]
  const lastPredicted = predictedPrices[predictedPrices.length - 1]
  const overallTrend = lastPredicted > firstPredicted ? "up" : lastPredicted < firstPredicted ? "down" : "stable"
  const trendPercentage = ((lastPredicted - firstPredicted) / firstPredicted) * 100

  const exportChartData = () => {
    const headers = ["Date", "Historical Price", "Predicted Price", "Confidence Lower", "Confidence Upper"]
    const csvData = [
      headers.join(","),
      ...data.map((row) =>
        [
          row.date,
          row.historical_price || "",
          row.predicted_price || "",
          row.confidence_lower || "",
          row.confidence_upper || "",
        ].join(","),
      ),
    ].join("\n")

    const blob = new Blob([csvData], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `${commodity}-price-prediction-${new Date().toISOString().split("T")[0]}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    window.URL.revokeObjectURL(url)
  }

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card border rounded-lg p-3 shadow-lg">
          <p className="font-medium mb-2">{new Date(label).toLocaleDateString()}</p>
          {payload.map((entry: any, index: number) => (
            <div key={index} className="flex items-center gap-2 text-sm">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }} />
              <span className="capitalize">{entry.dataKey.replace(/_/g, " ")}:</span>
              <span className="font-semibold">₹{entry.value?.toLocaleString()}</span>
            </div>
          ))}
        </div>
      )
    }
    return null
  }

  return (
    <Card className="h-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Price Prediction Chart - {commodity}
          </CardTitle>
          <div className="flex items-center gap-2">
            <Button
              variant={chartType === "line" ? "default" : "outline"}
              size="sm"
              onClick={() => setChartType("line")}
            >
              Line
            </Button>
            <Button
              variant={chartType === "area" ? "default" : "outline"}
              size="sm"
              onClick={() => setChartType("area")}
            >
              Area
            </Button>
            <Button variant="outline" size="sm" onClick={() => setShowConfidence(!showConfidence)}>
              Confidence
            </Button>
            <Button variant="outline" size="sm" onClick={exportChartData}>
              <Download className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Price Statistics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
          <div className="text-center">
            <div className="text-lg font-bold text-primary">₹{currentPrice.toLocaleString()}</div>
            <div className="text-xs text-muted-foreground">Current Price</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold">₹{Math.round(avgPredictedPrice).toLocaleString()}</div>
            <div className="text-xs text-muted-foreground">Avg Predicted</div>
          </div>
          <div className="text-center">
            <div
              className={`text-lg font-bold flex items-center justify-center gap-1 ${
                overallTrend === "up" ? "text-green-600" : overallTrend === "down" ? "text-red-600" : "text-gray-600"
              }`}
            >
              {overallTrend === "up" ? "↗" : overallTrend === "down" ? "↘" : "→"}
              {Math.abs(trendPercentage).toFixed(1)}%
            </div>
            <div className="text-xs text-muted-foreground">Trend</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold">{volatility.toFixed(1)}%</div>
            <div className="text-xs text-muted-foreground">Volatility</div>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }} className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            {chartType === "area" ? (
              <AreaChart data={data}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis
                  dataKey="date"
                  tickFormatter={(date) =>
                    new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric" })
                  }
                  className="text-xs"
                />
                <YAxis tickFormatter={(value) => `₹${(value / 1000).toFixed(1)}k`} className="text-xs" />
                <Tooltip content={<CustomTooltip />} />

                {/* Confidence Band */}
                {showConfidence && (
                  <Area
                    type="monotone"
                    dataKey="confidence_upper"
                    stackId="confidence"
                    stroke="none"
                    fill="hsl(var(--primary))"
                    fillOpacity={0.1}
                  />
                )}
                {showConfidence && (
                  <Area
                    type="monotone"
                    dataKey="confidence_lower"
                    stackId="confidence"
                    stroke="none"
                    fill="white"
                    fillOpacity={1}
                  />
                )}

                {/* Historical Prices */}
                <Area
                  type="monotone"
                  dataKey="historical_price"
                  stroke="hsl(var(--muted-foreground))"
                  fill="hsl(var(--muted-foreground))"
                  fillOpacity={0.2}
                  strokeWidth={2}
                />

                {/* Predicted Prices */}
                <Area
                  type="monotone"
                  dataKey="predicted_price"
                  stroke="hsl(var(--primary))"
                  fill="hsl(var(--primary))"
                  fillOpacity={0.3}
                  strokeWidth={3}
                />

                {/* Current Price Reference Line */}
                <ReferenceLine
                  y={currentPrice}
                  stroke="hsl(var(--accent))"
                  strokeDasharray="5 5"
                  label={{ value: "Current", position: "topRight" }}
                />
              </AreaChart>
            ) : (
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis
                  dataKey="date"
                  tickFormatter={(date) =>
                    new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric" })
                  }
                  className="text-xs"
                />
                <YAxis tickFormatter={(value) => `₹${(value / 1000).toFixed(1)}k`} className="text-xs" />
                <Tooltip content={<CustomTooltip />} />

                {/* Confidence Lines */}
                {showConfidence && (
                  <>
                    <Line
                      type="monotone"
                      dataKey="confidence_upper"
                      stroke="hsl(var(--primary))"
                      strokeWidth={1}
                      strokeDasharray="3 3"
                      dot={false}
                      opacity={0.5}
                    />
                    <Line
                      type="monotone"
                      dataKey="confidence_lower"
                      stroke="hsl(var(--primary))"
                      strokeWidth={1}
                      strokeDasharray="3 3"
                      dot={false}
                      opacity={0.5}
                    />
                  </>
                )}

                {/* Historical Prices */}
                <Line
                  type="monotone"
                  dataKey="historical_price"
                  stroke="hsl(var(--muted-foreground))"
                  strokeWidth={2}
                  dot={{ fill: "hsl(var(--muted-foreground))", strokeWidth: 2, r: 4 }}
                />

                {/* Predicted Prices */}
                <Line
                  type="monotone"
                  dataKey="predicted_price"
                  stroke="hsl(var(--primary))"
                  strokeWidth={3}
                  dot={{ fill: "hsl(var(--primary))", strokeWidth: 2, r: 5 }}
                />

                {/* Current Price Reference Line */}
                <ReferenceLine
                  y={currentPrice}
                  stroke="hsl(var(--accent))"
                  strokeDasharray="5 5"
                  label={{ value: "Current", position: "topRight" }}
                />
              </LineChart>
            )}
          </ResponsiveContainer>
        </motion.div>

        {/* Chart Legend */}
        <div className="flex flex-wrap items-center justify-center gap-4 mt-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-muted-foreground rounded-full"></div>
            <span>Historical</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-primary rounded-full"></div>
            <span>Predicted</span>
          </div>
          {showConfidence && (
            <div className="flex items-center gap-2">
              <div className="w-3 h-1 bg-primary opacity-50 border-dashed border border-primary"></div>
              <span>Confidence Band</span>
            </div>
          )}
          <div className="flex items-center gap-2">
            <div className="w-3 h-1 bg-accent border-dashed border border-accent"></div>
            <span>Current Price</span>
          </div>
        </div>

        {/* Prediction Summary */}
        <div className="mt-4 p-4 bg-muted/30 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <Target className="h-4 w-4 text-primary" />
            <span className="font-medium text-sm">Prediction Summary</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">Forecast Period:</span>
              <span className="ml-2 font-medium">{predictionHorizon} days</span>
            </div>
            <div>
              <span className="text-muted-foreground">Price Range:</span>
              <span className="ml-2 font-medium">
                ₹{minPrice.toLocaleString()} - ₹{maxPrice.toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
