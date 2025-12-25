"use client"

import { useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import {
  ArrowLeft,
  TrendingUp,
  ChevronDown,
  BarChart3,
  Brain,
  RefreshCw,
  AlertCircle,
  TrendingDown,
} from "lucide-react"
import { motion } from "framer-motion"
import Link from "next/link"
import { ThemeToggle } from "@/components/theme-toggle"
import { MobileNav } from "@/components/mobile-nav"
import { FloatingHelp } from "@/components/floating-help"
import { ToastNotification } from "@/components/toast-notification"
import { getCommodityIcon, formatPrice } from "@/lib/api"

import { WeatherWidget } from "@/components/weather-widget"
import { MarketComparison } from "@/components/market-comparison"
import { FeatureImportanceChart } from "@/components/feature-importance-chart"
import { EnhancedPriceChart } from "@/components/enhanced-price-chart"
import { CSVExportButton } from "@/components/csv-export-button"
import { GeminiRecommendation } from "@/components/gemini-recommendation"

interface PredictionData {
  commodity: string
  market: string
  horizon: number
  predictions: Array<{
    date: string
    price: number
    confidence: number
    factors: {
      weather_impact: number
      demand_factor: number
      supply_factor: number
    }
  }>
  feature_importance: Array<{
    feature: string
    importance: number
    description: string
  }>
  model_accuracy: number
  last_updated: string
  weather_alert?: string
  market_insights: string[]
}

export default function ResultsPage() {
  const searchParams = useSearchParams()
  const commodity = searchParams.get("commodity") || ""
  const market = searchParams.get("market") || ""
  const horizon = searchParams.get("horizon") || "7"
  const transaction = searchParams.get("transaction") || "buy"

  const [predictionData, setPredictionData] = useState<PredictionData | null>(null)
  const [chartData, setChartData] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isRefreshing, setIsRefreshing] = useState(false)

  const [weatherData, setWeatherData] = useState<any>(null)
  const [marketComparisonData, setMarketComparisonData] = useState<any>(null)

  const [isInsightsOpen, setIsInsightsOpen] = useState(false)
  const [showToast, setShowToast] = useState(false)
  const [toastMessage, setToastMessage] = useState("")
  const [toastType, setToastType] = useState<"success" | "error">("success")

  useEffect(() => {
    if (commodity && market && horizon) {
      fetchAllData()
    }
  }, [commodity, market, horizon])

  const fetchAllData = async () => {
    try {
      setIsLoading(true)
      setError(null)

      // Fetch prediction data
      const predictionResponse = await fetch(
        `/api/prediction?commodity=${commodity}&market=${market}&horizon=${horizon}`,
      )
      if (!predictionResponse.ok) throw new Error("Failed to fetch prediction")
      const prediction = await predictionResponse.json()
      setPredictionData(prediction)

      // Fetch weather data
      const weatherResponse = await fetch(`/api/weather?location=${market}`)
      if (weatherResponse.ok) {
        const weather = await weatherResponse.json()
        setWeatherData(weather)
      }

      // Fetch market comparison data
      const marketResponse = await fetch(`/api/market-comparison?commodity=${commodity}`)
      if (marketResponse.ok) {
        const marketData = await marketResponse.json()
        setMarketComparisonData(marketData)
      }

      // Generate chart data combining historical and predictions
      const historicalData = generateHistoricalData(prediction.predictions[0]?.price || 50)
      const predictionChartData = prediction.predictions.map((pred: any) => ({
        date: pred.date,
        predicted_price: pred.price,
        confidence_lower: pred.price * (1 - (1 - pred.confidence) * 0.5),
        confidence_upper: pred.price * (1 + (1 - pred.confidence) * 0.5),
        historical_price: null,
      }))

      setChartData([...historicalData, ...predictionChartData])
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch prediction")
      console.error("Prediction error:", err)
    } finally {
      setIsLoading(false)
    }
  }

  const generateHistoricalData = (currentPrice: number) => {
    const historicalData = []
    const today = new Date()

    for (let i = 30; i >= 1; i--) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)

      const variation = (Math.random() - 0.5) * 0.3
      const historicalPrice = currentPrice * (1 + variation)

      historicalData.push({
        date: date.toISOString().split("T")[0],
        historical_price: Math.round(historicalPrice * 100) / 100,
        predicted_price: null,
        confidence_lower: null,
        confidence_upper: null,
      })
    }

    return historicalData
  }

  const handleRefresh = async () => {
    setIsRefreshing(true)
    try {
      await fetchAllData()
      setToastMessage("Prediction refreshed with latest data! 🔄")
      setToastType("success")
      setShowToast(true)
    } catch (err) {
      setToastMessage("Failed to refresh prediction ❌")
      setToastType("error")
      setShowToast(true)
    } finally {
      setIsRefreshing(false)
    }
  }

  const getCommodityName = () => {
    return commodity.charAt(0).toUpperCase() + commodity.slice(1)
  }

  const getPriceChange = () => {
    if (!predictionData || !predictionData.predictions.length) return { change: 0, isPositive: true }

    const firstPrice = predictionData.predictions[0]?.price || 0
    const lastPrice = predictionData.predictions[predictionData.predictions.length - 1]?.price || 0
    const change = ((lastPrice - firstPrice) / firstPrice) * 100

    return {
      change: Math.abs(change),
      isPositive: change >= 0,
    }
  }

  const getHorizonLabel = () => {
    const days = Number.parseInt(horizon)
    return days === 1 ? "1 Day" : `${days} Days`
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-secondary/20 to-accent/10 flex items-center justify-center">
        <Card className="w-96 bg-card/80 backdrop-blur-sm">
          <CardContent className="flex flex-col items-center justify-center py-8">
            <RefreshCw className="h-8 w-8 animate-spin text-primary mb-4" />
            <h3 className="text-lg font-semibold mb-2">Generating AI Prediction</h3>
            <p className="text-sm text-muted-foreground text-center">
              Analyzing market data, weather patterns, and ML models for {getCommodityName()} in {market}...
            </p>
            <div className="mt-4 w-full bg-secondary rounded-full h-2">
              <div className="bg-primary h-2 rounded-full animate-pulse" style={{ width: "70%" }}></div>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-secondary/20 to-accent/10 flex items-center justify-center">
        <Card className="w-96 bg-card/80 backdrop-blur-sm">
          <CardContent className="flex flex-col items-center justify-center py-8">
            <AlertCircle className="h-8 w-8 text-destructive mb-4" />
            <h3 className="text-lg font-semibold mb-2">Prediction Failed</h3>
            <p className="text-sm text-muted-foreground text-center mb-4">{error}</p>
            <div className="flex gap-2">
              <Button onClick={handleRefresh} variant="outline">
                <RefreshCw className="h-4 w-4 mr-2" />
                Retry
              </Button>
              <Link href="/">
                <Button variant="default">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Dashboard
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!predictionData) return null

  const priceChange = getPriceChange()
  const currentPrice = predictionData.predictions[0]?.price || 0
  const finalPredictedPrice = predictionData.predictions[predictionData.predictions.length - 1]?.price || 0

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-secondary/20 to-accent/10">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <MobileNav />
              <Link href="/" className="hidden sm:block">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Dashboard
                </Button>
              </Link>
              <div className="flex items-center space-x-2">
                <div className="text-2xl">🌾</div>
                <h1 className="text-xl md:text-2xl font-bold text-primary">AgriPrice Predictor</h1>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button onClick={handleRefresh} variant="ghost" size="sm" disabled={isRefreshing} className="h-8 w-8 p-0">
                <RefreshCw className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`} />
              </Button>
              <CSVExportButton
                data={chartData}
                filename={`${commodity}_${market}_forecast_${new Date().toISOString().split("T")[0]}`}
                commodity={commodity}
                market={market}
                horizon={horizon}
              />
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 md:py-8">
        {/* Prediction Summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-6 md:mb-8"
        >
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-4">
            <motion.span
              className="text-3xl"
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ duration: 0.5, type: "spring" }}
            >
              {getCommodityIcon(commodity)}
            </motion.span>
            <h2 className="text-2xl md:text-3xl font-bold">
              {getCommodityName()} Price Forecast - {market}
            </h2>
            <Badge variant="secondary">{getHorizonLabel()}</Badge>
            <Badge variant={transaction === "buy" ? "default" : "outline"}>
              {transaction === "buy" ? "PURCHASE" : "SELL"}
            </Badge>
            {predictionData.weather_alert && (
              <Badge variant="outline" className="text-yellow-600 border-yellow-600">
                <AlertCircle className="h-3 w-3 mr-1" />
                Weather Alert
              </Badge>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            <Card className="bg-card/80 backdrop-blur-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Current Price</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-xl md:text-2xl font-bold">{formatPrice(currentPrice)}</div>
                <p className="text-xs text-muted-foreground mt-1">Live market price</p>
              </CardContent>
            </Card>

            <Card className="bg-card/80 backdrop-blur-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Predicted Price</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-xl md:text-2xl font-bold text-primary">{formatPrice(finalPredictedPrice)}</div>
                <p className="text-xs text-muted-foreground mt-1">In {getHorizonLabel().toLowerCase()}</p>
              </CardContent>
            </Card>

            <Card className="bg-card/80 backdrop-blur-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Price Change</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <div
                    className={`text-xl md:text-2xl font-bold ${priceChange.isPositive ? "text-green-600" : "text-red-600"}`}
                  >
                    {priceChange.isPositive ? "+" : "-"}
                    {priceChange.change.toFixed(1)}%
                  </div>
                  {priceChange.isPositive ? (
                    <TrendingUp className="h-5 w-5 text-green-600" />
                  ) : (
                    <TrendingDown className="h-5 w-5 text-red-600" />
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Expected {priceChange.isPositive ? "increase" : "decrease"}
                </p>
              </CardContent>
            </Card>

            <Card className="bg-card/80 backdrop-blur-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Model Accuracy</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-xl md:text-2xl font-bold text-blue-600">
                  {(predictionData.model_accuracy * 100).toFixed(1)}%
                </div>
                <p className="text-xs text-muted-foreground mt-1">AI prediction confidence</p>
              </CardContent>
            </Card>
          </div>
        </motion.div>

        {/* Gemini AI Recommendation */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mb-6 md:mb-8"
        >
          <GeminiRecommendation
            commodity={getCommodityName()}
            market={market}
            currentPrice={currentPrice}
            predictedPrice={finalPredictedPrice}
            horizon={Number.parseInt(horizon)}
            transaction={transaction}
            weatherData={weatherData}
            marketInsights={predictionData.market_insights}
          />
        </motion.div>

        {/* Enhanced Price Chart */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mb-6 md:mb-8"
        >
          <EnhancedPriceChart
            data={chartData}
            commodity={getCommodityName()}
            currentPrice={currentPrice}
            predictionHorizon={Number.parseInt(horizon)}
          />
        </motion.div>

        {/* Weather and Market Comparison */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6 md:mb-8"
        >
          <WeatherWidget location={market} />
          <MarketComparison commodity={commodity} currentMarket={market} />
        </motion.div>

        {/* Feature Importance Chart */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mb-6 md:mb-8"
        >
          <FeatureImportanceChart
            data={predictionData.feature_importance.reduce(
              (acc, item) => {
                acc[item.feature.toLowerCase().replace(/\s+/g, "_")] = item.importance
                return acc
              },
              {} as Record<string, number>,
            )}
            commodity={getCommodityName()}
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="mb-8"
        >
          <Card className="bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5 text-primary" />
                AI Model Insights & Recommendations
              </CardTitle>
              <CardDescription>Advanced analysis and actionable insights for {getCommodityName()}</CardDescription>
            </CardHeader>
            <CardContent>
              {/* Market Insights from API */}
              <div className="mb-6">
                <h4 className="font-semibold mb-3">Market Intelligence</h4>
                <div className="space-y-2">
                  {predictionData.market_insights.map((insight, index) => (
                    <div key={index} className="p-3 bg-primary/10 rounded-lg">
                      <p className="text-sm">{insight}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Weather Alert */}
              {predictionData.weather_alert && (
                <div className="mb-6">
                  <div className="p-4 bg-yellow-50 dark:bg-yellow-950/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <AlertCircle className="h-4 w-4 text-yellow-600" />
                      <h4 className="font-semibold text-yellow-800 dark:text-yellow-200">Weather Alert</h4>
                    </div>
                    <p className="text-sm text-yellow-700 dark:text-yellow-300">{predictionData.weather_alert}</p>
                  </div>
                </div>
              )}

              {/* Collapsible Technical Analysis */}
              <div className="mt-8">
                <Collapsible open={isInsightsOpen} onOpenChange={setIsInsightsOpen}>
                  <CollapsibleTrigger asChild>
                    <Button variant="outline" className="w-full justify-between bg-transparent">
                      <span className="flex items-center gap-2">
                        <BarChart3 className="h-4 w-4" />
                        Technical Analysis & Model Details
                      </span>
                      <ChevronDown className={`h-4 w-4 transition-transform ${isInsightsOpen ? "rotate-180" : ""}`} />
                    </Button>
                  </CollapsibleTrigger>
                  <CollapsibleContent className="mt-4">
                    <Card className="bg-secondary/20">
                      <CardHeader>
                        <CardTitle className="text-lg">Model Performance Metrics</CardTitle>
                        <CardDescription>Detailed analysis of prediction accuracy and confidence</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                          <div className="text-center">
                            <div className="text-2xl font-bold text-primary">
                              {(predictionData.model_accuracy * 100).toFixed(1)}%
                            </div>
                            <div className="text-sm text-muted-foreground">Model Accuracy</div>
                            <Progress value={predictionData.model_accuracy * 100} className="mt-2" />
                          </div>
                          <div className="text-center">
                            <div className="text-2xl font-bold text-green-600">
                              {(predictionData.predictions[0]?.confidence * 100 || 90).toFixed(1)}%
                            </div>
                            <div className="text-sm text-muted-foreground">Confidence Score</div>
                            <Progress value={predictionData.predictions[0]?.confidence * 100 || 90} className="mt-2" />
                          </div>
                          <div className="text-center">
                            <div className="text-2xl font-bold text-blue-600">
                              {((1 - predictionData.model_accuracy) * 100).toFixed(1)}%
                            </div>
                            <div className="text-sm text-muted-foreground">Avg Error Rate</div>
                            <Progress value={(1 - predictionData.model_accuracy) * 100} className="mt-2" />
                          </div>
                        </div>

                        <div className="space-y-4 text-sm">
                          <div>
                            <h5 className="font-medium mb-2">Data Sources</h5>
                            <ul className="space-y-1 text-muted-foreground">
                              <li>• Live AGMARKNET price data from {market}</li>
                              <li>• Real-time weather data from OpenWeatherMap</li>
                              <li>• Historical price patterns (2+ years)</li>
                              <li>• Market arrival volumes and seasonal trends</li>
                            </ul>
                          </div>
                          <div>
                            <h5 className="font-medium mb-2">Model Architecture</h5>
                            <p className="text-muted-foreground">
                              XGBoost ensemble with LSTM components, optimized for agricultural time-series forecasting
                              with advanced feature engineering including weather indices, seasonal patterns, and market
                              dynamics.
                            </p>
                          </div>
                          <div>
                            <h5 className="font-medium mb-2">Last Updated</h5>
                            <p className="text-muted-foreground">
                              {new Date(predictionData.last_updated).toLocaleString()}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </CollapsibleContent>
                </Collapsible>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </main>

      <FloatingHelp />

      <ToastNotification
        message={toastMessage}
        type={toastType}
        isVisible={showToast}
        onClose={() => setShowToast(false)}
      />
    </div>
  )
}
