"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Calendar,
  TrendingUp,
  MapPin,
  Search,
  RefreshCw,
  Wifi,
  WifiOff,
  Cloud,
  ShoppingCart,
  TrendingDown,
  Stethoscope,
  Sprout,
} from "lucide-react"
import { motion } from "framer-motion"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ThemeToggle } from "@/components/theme-toggle"
import { MobileNav } from "@/components/mobile-nav"
import { FloatingHelp } from "@/components/floating-help"
import { ToastNotification } from "@/components/toast-notification"
import { LivePriceTicker } from "@/components/live-price-ticker"
import { PriceTrendIndicator } from "@/components/price-trend-indicator"
import { WeatherWidget } from "@/components/weather-widget"
import { MarketComparison } from "@/components/market-comparison"
import { apiClient, getCommodityIcon, formatPrice } from "@/lib/api"
import { useLanguage } from "@/lib/language-context"
import { LanguageSelector } from "@/components/language-selector"

const forecastHorizons = [
  { value: "1", label: "1 Day" },
  { value: "7", label: "7 Days" },
  { value: "14", label: "14 Days" },
  { value: "30", label: "30 Days" },
]

const transactionTypes = [
  { value: "buy", label: "Buy (Purchase)", icon: ShoppingCart },
  { value: "sell", label: "Sell", icon: TrendingDown },
]

export default function HomePage() {
  const [selectedCommodity, setSelectedCommodity] = useState("")
  const [selectedMarket, setSelectedMarket] = useState("")
  const [selectedHorizon, setSelectedHorizon] = useState("")
  const [selectedTransaction, setSelectedTransaction] = useState("buy")
  const [showToast, setShowToast] = useState(false)
  const [toastMessage, setToastMessage] = useState("")
  const [toastType, setToastType] = useState<"success" | "error">("success")

  const [commodities, setCommodities] = useState<string[]>([])
  const [markets, setMarkets] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isApiConnected, setIsApiConnected] = useState(false)
  const [currentPrice, setCurrentPrice] = useState<number | null>(null)
  const [previousPrice, setPreviousPrice] = useState<number | null>(null)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [weatherData, setWeatherData] = useState<any>(null)

  const router = useRouter()

  useEffect(() => {
    loadCommoditiesAndMarkets()
    checkApiHealth()
  }, [])

  useEffect(() => {
    if (selectedCommodity && selectedMarket && isApiConnected) {
      fetchCurrentPrice()
      fetchWeatherData()
    }
  }, [selectedCommodity, selectedMarket, isApiConnected])

  const checkApiHealth = async () => {
    try {
      await apiClient.healthCheck()
      setIsApiConnected(true)
    } catch (error) {
      setIsApiConnected(false)
      console.error("API health check failed:", error)
    }
  }

  const loadCommoditiesAndMarkets = async () => {
    try {
      setIsLoading(true)
      const data = await apiClient.getCommodities()
      setCommodities(data.commodities)
      setMarkets(data.markets)
      setIsApiConnected(true)
    } catch (error) {
      console.error("Failed to load commodities and markets:", error)
      setIsApiConnected(false)
      setCommodities(["Tomato", "Onion", "Potato", "Carrot", "Cabbage"])
      setMarkets(["Bangalore", "Delhi", "Chennai", "Mumbai", "Kolkata"])
    } finally {
      setIsLoading(false)
    }
  }

  const fetchCurrentPrice = async () => {
    if (!selectedCommodity || !selectedMarket) return

    try {
      setPreviousPrice(currentPrice)
      const priceData = await apiClient.getSpecificPrice(selectedCommodity, selectedMarket)
      setCurrentPrice(priceData.current_price)
    } catch (error) {
      console.error("Failed to fetch current price:", error)
      setCurrentPrice(null)
    }
  }

  const fetchWeatherData = async () => {
    if (!selectedMarket) return

    try {
      const response = await fetch(`/api/weather?location=${selectedMarket}`)
      if (response.ok) {
        const data = await response.json()
        setWeatherData(data)
      }
    } catch (error) {
      console.error("Failed to fetch weather data:", error)
    }
  }

  const handleRefresh = async () => {
    setIsRefreshing(true)
    try {
      await loadCommoditiesAndMarkets()
      if (selectedCommodity && selectedMarket) {
        await fetchCurrentPrice()
        await fetchWeatherData()
      }
      setToastMessage("Live data refreshed successfully ✅")
      setToastType("success")
      setShowToast(true)
    } catch (error) {
      setToastMessage("Failed to refresh data ❌")
      setToastType("error")
      setShowToast(true)
    } finally {
      setIsRefreshing(false)
    }
  }

  const handlePredict = () => {
    if (selectedCommodity && selectedMarket && selectedHorizon) {
      setToastMessage("Generating AI prediction with Gemini analysis... 🔮")
      setToastType("success")
      setShowToast(true)

      setTimeout(() => {
        router.push(
          `/results?commodity=${selectedCommodity}&market=${selectedMarket}&horizon=${selectedHorizon}&transaction=${selectedTransaction}`,
        )
      }, 1000)
    }
  }

  const getSelectedCommodityIcon = () => {
    return selectedCommodity ? getCommodityIcon(selectedCommodity) : "🌾"
  }

  const { t } = useLanguage()

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-secondary/20 to-accent/10">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <MobileNav />
              <div className="flex items-center space-x-2">
                <div className="text-2xl">🌾</div>
                <h1 className="text-xl md:text-2xl font-bold text-primary">{t.appName}</h1>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="hidden lg:flex items-center space-x-2">
                <div className="flex items-center space-x-1 text-sm">
                  {isApiConnected ? (
                    <>
                      <Wifi className="h-4 w-4 text-green-500" />
                      <span className="text-green-600 dark:text-green-400">{t.liveData}</span>
                    </>
                  ) : (
                    <>
                      <WifiOff className="h-4 w-4 text-red-500" />
                      <span className="text-red-600 dark:text-red-400">{t.offline}</span>
                    </>
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleRefresh}
                  disabled={isRefreshing}
                  className="h-8 w-8 p-0"
                >
                  <RefreshCw className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`} />
                </Button>
              </div>
              <div className="hidden md:block text-sm text-muted-foreground">{t.tagline}</div>
              <LanguageSelector />
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6 md:py-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-6"
        >
          <LivePriceTicker selectedCommodity={selectedCommodity} selectedMarket={selectedMarket} />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-8 md:mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-balance mb-4">{t.mainTitle}</h2>
          <p className="text-lg md:text-xl text-muted-foreground text-balance max-w-2xl mx-auto px-4">
            {t.mainDescription}
          </p>
        </motion.div>

        {selectedMarket && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8 max-w-6xl mx-auto"
          >
            <WeatherWidget location={selectedMarket} />
            {selectedCommodity && <MarketComparison commodity={selectedCommodity} currentMarket={selectedMarket} />}
          </motion.div>
        )}

        {/* Prediction Form */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="max-w-4xl mx-auto"
        >
          <Card className="shadow-lg border-0 bg-card/80 backdrop-blur-sm">
            <CardHeader className="text-center">
              <CardTitle className="text-xl md:text-2xl flex items-center justify-center gap-2">
                <TrendingUp className="h-5 w-5 md:h-6 md:w-6 text-primary" />
                AI Price Prediction Dashboard
                {selectedCommodity && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.3 }}
                    className="text-2xl"
                  >
                    {getSelectedCommodityIcon()}
                  </motion.span>
                )}
              </CardTitle>
              <CardDescription className="text-sm md:text-base">
                Select your commodity, market, transaction type, and forecast period for AI-powered price predictions
              </CardDescription>
              {currentPrice && selectedCommodity && selectedMarket && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mt-4 p-4 bg-primary/10 rounded-lg"
                >
                  <div className="text-sm text-muted-foreground mb-1">
                    {t.currentPrice} {selectedMarket}
                  </div>
                  <div className="flex items-center justify-center gap-3">
                    <div className="text-2xl font-bold text-primary">{formatPrice(currentPrice)}</div>
                    <PriceTrendIndicator
                      currentPrice={currentPrice}
                      previousPrice={previousPrice}
                      size="lg"
                      showPercentage
                    />
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">{t.liveMarketData}</div>
                </motion.div>
              )}
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                {/* Commodity Selection */}
                <div className="space-y-2">
                  <label className="text-sm font-medium flex items-center gap-2">
                    <Search className="h-4 w-4" />
                    {t.selectCommodity}
                  </label>
                  <Select value={selectedCommodity} onValueChange={setSelectedCommodity} disabled={isLoading}>
                    <SelectTrigger className="h-12">
                      <SelectValue placeholder={isLoading ? t.loading : t.chooseCrop} />
                    </SelectTrigger>
                    <SelectContent>
                      {commodities.map((commodity) => (
                        <SelectItem key={commodity} value={commodity}>
                          <div className="flex items-center gap-2">
                            <span className="text-lg">{getCommodityIcon(commodity)}</span>
                            <span>{commodity}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Market Selection */}
                <div className="space-y-2">
                  <label className="text-sm font-medium flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    {t.selectMarket}
                  </label>
                  <Select value={selectedMarket} onValueChange={setSelectedMarket} disabled={isLoading}>
                    <SelectTrigger className="h-12">
                      <SelectValue placeholder={isLoading ? t.loading : t.chooseMarket} />
                    </SelectTrigger>
                    <SelectContent>
                      {markets.map((market) => (
                        <SelectItem key={market} value={market}>
                          {market}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Transaction Type */}
                <div className="space-y-2">
                  <label className="text-sm font-medium flex items-center gap-2">
                    <ShoppingCart className="h-4 w-4" />
                    {t.selectTransaction}
                  </label>
                  <Select value={selectedTransaction} onValueChange={setSelectedTransaction}>
                    <SelectTrigger className="h-12">
                      <SelectValue placeholder={t.selectType} />
                    </SelectTrigger>
                    <SelectContent>
                      {transactionTypes.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          <div className="flex items-center gap-2">
                            <type.icon className="h-4 w-4" />
                            <span>{type.label}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Forecast Horizon */}
                <div className="space-y-2">
                  <label className="text-sm font-medium flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    {t.selectForecast}
                  </label>
                  <Select value={selectedHorizon} onValueChange={setSelectedHorizon}>
                    <SelectTrigger className="h-12">
                      <SelectValue placeholder={t.selectPeriod} />
                    </SelectTrigger>
                    <SelectContent>
                      {forecastHorizons.map((horizon) => (
                        <SelectItem key={horizon.value} value={horizon.value}>
                          {horizon.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Mobile Refresh Button */}
              <div className="flex justify-center lg:hidden">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleRefresh}
                  disabled={isRefreshing}
                  className="flex items-center gap-2 bg-transparent"
                >
                  <RefreshCw className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`} />
                  {isApiConnected ? (
                    <span className="flex items-center gap-1">
                      <Wifi className="h-3 w-3 text-green-500" />
                      {t.refresh}
                    </span>
                  ) : (
                    <span className="flex items-center gap-1">
                      <WifiOff className="h-3 w-3 text-red-500" />
                      {t.reconnect}
                    </span>
                  )}
                </Button>
              </div>

              {/* Predict Button */}
              <div className="flex justify-center pt-4">
                <Button
                  onClick={handlePredict}
                  disabled={!selectedCommodity || !selectedMarket || !selectedHorizon}
                  size="lg"
                  className="w-full sm:w-auto px-8 py-3 text-lg font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg disabled:hover:scale-100 bg-gradient-to-r from-primary to-primary/80"
                >
                  <TrendingUp className="mr-2 h-5 w-5" />
                  {t.predictButton}
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Feature Cards */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6 mt-8 md:mt-12 max-w-7xl mx-auto"
        >
          <Card className="text-center hover:shadow-lg transition-all duration-300 hover:-translate-y-1 group">
            <CardHeader>
              <div className="mx-auto w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-2 group-hover:bg-primary/20 transition-colors">
                <TrendingUp className="h-6 w-6 text-primary" />
              </div>
              <CardTitle className="text-lg md:text-xl">{t.aiForecasts}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm md:text-base text-muted-foreground">{t.aiForecastsDesc}</p>
            </CardContent>
          </Card>

          <Card className="text-center hover:shadow-lg transition-all duration-300 hover:-translate-y-1 group">
            <CardHeader>
              <div className="mx-auto w-12 h-12 bg-blue-500/10 rounded-full flex items-center justify-center mb-2 group-hover:bg-blue-500/20 transition-colors">
                <Cloud className="h-6 w-6 text-blue-600" />
              </div>
              <CardTitle className="text-lg md:text-xl">{t.weatherIntegration}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm md:text-base text-muted-foreground">{t.weatherIntegrationDesc}</p>
            </CardContent>
          </Card>

          <Card className="text-center hover:shadow-lg transition-all duration-300 hover:-translate-y-1 group">
            <CardHeader>
              <div className="mx-auto w-12 h-12 bg-accent/20 rounded-full flex items-center justify-center mb-2 group-hover:bg-accent/30 transition-colors">
                <MapPin className="h-6 w-6 text-accent-foreground" />
              </div>
              <CardTitle className="text-lg md:text-xl">{t.multiMarketAnalysis}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm md:text-base text-muted-foreground">{t.multiMarketAnalysisDesc}</p>
            </CardContent>
          </Card>

          <Link href="/crop-doctor">
            <Card className="text-center hover:shadow-lg transition-all duration-300 hover:-translate-y-1 group cursor-pointer border-2 hover:border-red-400 dark:hover:border-red-600 h-full">
              <CardHeader>
                <div className="mx-auto w-12 h-12 bg-red-100 dark:bg-red-900 rounded-full flex items-center justify-center mb-2 group-hover:scale-110 transition-transform duration-300">
                  <Stethoscope className="h-6 w-6 text-red-600 dark:text-red-400" />
                </div>
                <CardTitle className="text-lg md:text-xl flex items-center justify-center gap-2">
                  {t.cropDoctor}{" "}
                  <span className="text-xs bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200 px-2 py-1 rounded-full">
                    {t.newLabel}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm md:text-base text-muted-foreground">{t.cropDoctorDesc}</p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/crop-planner">
            <Card className="text-center hover:shadow-lg transition-all duration-300 hover:-translate-y-1 group cursor-pointer border-2 hover:border-green-400 dark:hover:border-green-600 h-full">
              <CardHeader>
                <div className="mx-auto w-12 h-12 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mb-2 group-hover:scale-110 transition-transform duration-300">
                  <Sprout className="h-6 w-6 text-green-600 dark:text-green-400" />
                </div>
                <CardTitle className="text-lg md:text-xl flex items-center justify-center gap-2">
                  {t.cropPlanner}{" "}
                  <span className="text-xs bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 px-2 py-1 rounded-full">
                    {t.newLabel}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm md:text-base text-muted-foreground">{t.cropPlannerDesc}</p>
              </CardContent>
            </Card>
          </Link>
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
