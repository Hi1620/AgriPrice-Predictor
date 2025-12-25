"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  ArrowLeft,
  Leaf,
  MapPin,
  Cloud,
  Droplets,
  Thermometer,
  Sun,
  Wind,
  Sparkles,
  TrendingUp,
  Calendar,
  AlertTriangle,
  CheckCircle,
  Loader2,
  RefreshCw,
  CloudRain,
  CloudSun,
  CloudLightning,
  CloudFog,
  Snowflake,
  Gauge,
  Eye,
  Sunrise,
  Sunset,
} from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { ThemeToggle } from "@/components/theme-toggle"

interface LiveWeather {
  location: string
  state: string
  current: {
    temperature: number
    feelsLike: number
    humidity: number
    precipitation: number
    windSpeed: number
    pressure: number
    uvIndex: number
    condition: string
    icon: string
  }
  forecast: Array<{
    date: string
    maxTemp: number
    minTemp: number
    precipitation: number
    precipProbability: number
    sunrise: string
    sunset: string
  }>
  season: string
  lastUpdated: string
  isFallback?: boolean
}

interface CropRecommendation {
  cropName: string
  cropEmoji: string
  suitabilityScore: number
  expectedYield: string
  growingPeriod: string
  waterRequirement: string
  marketDemand: string
  estimatedProfit: string
  reasons: string[]
}

interface AvoidCrop {
  cropName: string
  cropEmoji: string
  reason: string
}

interface WeatherAnalysis {
  summary: string
  favorableFactors: string[]
  challenges: string[]
  recommendations: string[]
}

interface PlannerData {
  topRecommendations: CropRecommendation[]
  avoidCrops: AvoidCrop[]
  weatherAnalysis: WeatherAnalysis
  plantingTips: string[]
  bestPlantingWindow: string
  weatherData: {
    current: {
      temperature: number
      humidity: number
      precipitation: number
      windSpeed: number
    }
  }
  season: string
  location: string
  isFallback?: boolean
}

function WeatherIcon({ icon, className }: { icon: string; className?: string }) {
  switch (icon) {
    case "sun":
      return <Sun className={className} />
    case "cloud-sun":
      return <CloudSun className={className} />
    case "cloud-rain":
      return <CloudRain className={className} />
    case "cloud-lightning":
      return <CloudLightning className={className} />
    case "cloud-fog":
      return <CloudFog className={className} />
    case "snowflake":
      return <Snowflake className={className} />
    case "cloud-drizzle":
      return <CloudRain className={className} />
    default:
      return <Cloud className={className} />
  }
}

const markets = [
  "Bangalore",
  "Delhi",
  "Chennai",
  "Mumbai",
  "Kolkata",
  "Hyderabad",
  "Pune",
  "Ahmedabad",
  "Jaipur",
  "Lucknow",
]

export default function CropPlannerPage() {
  const [location, setLocation] = useState("")
  const [soilType, setSoilType] = useState("")
  const [farmSize, setFarmSize] = useState("")
  const [irrigationType, setIrrigationType] = useState("")
  const [loading, setLoading] = useState(false)
  const [plannerData, setPlannerData] = useState<PlannerData | null>(null)
  const [error, setError] = useState("")

  const [liveWeather, setLiveWeather] = useState<LiveWeather | null>(null)
  const [weatherLoading, setWeatherLoading] = useState(false)

  useEffect(() => {
    if (location) {
      fetchLiveWeather(location)
    } else {
      setLiveWeather(null)
    }
  }, [location])

  async function fetchLiveWeather(loc: string) {
    setWeatherLoading(true)
    try {
      const response = await fetch(`/api/live-weather?location=${encodeURIComponent(loc)}`)
      const data = await response.json()
      if (data.success) {
        setLiveWeather(data.data)
      }
    } catch (err) {
      console.error("Failed to fetch live weather:", err)
    } finally {
      setWeatherLoading(false)
    }
  }

  async function getRecommendations() {
    if (!location) {
      setError("Please select a location")
      return
    }

    setLoading(true)
    setError("")

    try {
      const response = await fetch("/api/crop-planner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ location, soilType, farmSize, irrigationType }),
      })

      const data = await response.json()

      if (data.success) {
        setPlannerData(data.data)
      } else {
        setError(data.error || "Failed to get recommendations")
      }
    } catch (err) {
      setError("Failed to connect to the server")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-secondary/20 to-accent/10">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href="/">
                <Button variant="ghost" size="icon">
                  <ArrowLeft className="h-5 w-5" />
                </Button>
              </Link>
              <div className="flex items-center space-x-2">
                <Leaf className="h-6 w-6 text-green-600" />
                <h1 className="text-xl md:text-2xl font-bold text-primary">AI Crop Planner</h1>
              </div>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 md:py-8">
        <AnimatePresence>
          {liveWeather && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-4xl mx-auto mb-6"
            >
              <Card className="border-2 border-blue-300 dark:border-blue-700 bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-950/50 dark:to-cyan-950/50">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <WeatherIcon icon={liveWeather.current.icon} className="h-6 w-6 text-blue-600" />
                      Live Weather in {liveWeather.location}, {liveWeather.state}
                    </CardTitle>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">
                        {liveWeather.season}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => fetchLiveWeather(location)}
                        disabled={weatherLoading}
                      >
                        <RefreshCw className={`h-4 w-4 ${weatherLoading ? "animate-spin" : ""}`} />
                      </Button>
                    </div>
                  </div>
                  <CardDescription className="flex items-center gap-2">
                    <span>{liveWeather.current.condition}</span>
                    <span className="text-xs">• Updated: {new Date(liveWeather.lastUpdated).toLocaleTimeString()}</span>
                    {liveWeather.isFallback && (
                      <Badge variant="secondary" className="text-xs">
                        Cached Data
                      </Badge>
                    )}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {/* Current Weather Stats */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                    <div className="flex items-center gap-2 p-3 bg-white/60 dark:bg-black/20 rounded-lg">
                      <Thermometer className="h-8 w-8 text-orange-500" />
                      <div>
                        <p className="text-2xl font-bold">{liveWeather.current.temperature}°C</p>
                        <p className="text-xs text-muted-foreground">Feels like {liveWeather.current.feelsLike}°C</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 p-3 bg-white/60 dark:bg-black/20 rounded-lg">
                      <Droplets className="h-8 w-8 text-blue-500" />
                      <div>
                        <p className="text-2xl font-bold">{liveWeather.current.humidity}%</p>
                        <p className="text-xs text-muted-foreground">Humidity</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 p-3 bg-white/60 dark:bg-black/20 rounded-lg">
                      <Wind className="h-8 w-8 text-cyan-500" />
                      <div>
                        <p className="text-2xl font-bold">{liveWeather.current.windSpeed} km/h</p>
                        <p className="text-xs text-muted-foreground">Wind Speed</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 p-3 bg-white/60 dark:bg-black/20 rounded-lg">
                      <Sun className="h-8 w-8 text-yellow-500" />
                      <div>
                        <p className="text-2xl font-bold">{liveWeather.current.uvIndex}</p>
                        <p className="text-xs text-muted-foreground">UV Index</p>
                      </div>
                    </div>
                  </div>

                  {/* Additional Weather Info */}
                  <div className="grid grid-cols-3 gap-3 mb-4">
                    <div className="flex items-center gap-2 p-2 bg-white/40 dark:bg-black/10 rounded-lg">
                      <CloudRain className="h-5 w-5 text-blue-400" />
                      <div>
                        <p className="text-sm font-semibold">{liveWeather.current.precipitation} mm</p>
                        <p className="text-xs text-muted-foreground">Precipitation</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 p-2 bg-white/40 dark:bg-black/10 rounded-lg">
                      <Gauge className="h-5 w-5 text-purple-400" />
                      <div>
                        <p className="text-sm font-semibold">{liveWeather.current.pressure} hPa</p>
                        <p className="text-xs text-muted-foreground">Pressure</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 p-2 bg-white/40 dark:bg-black/10 rounded-lg">
                      <Eye className="h-5 w-5 text-gray-400" />
                      <div>
                        <p className="text-sm font-semibold">{liveWeather.season.split(" ")[0]}</p>
                        <p className="text-xs text-muted-foreground">Season</p>
                      </div>
                    </div>
                  </div>

                  {/* 7-Day Forecast */}
                  {liveWeather.forecast.length > 0 && (
                    <div>
                      <p className="text-sm font-semibold mb-2 flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        7-Day Forecast
                      </p>
                      <div className="flex gap-2 overflow-x-auto pb-2">
                        {liveWeather.forecast.map((day, i) => (
                          <div
                            key={day.date}
                            className="flex-shrink-0 w-20 p-2 bg-white/50 dark:bg-black/20 rounded-lg text-center"
                          >
                            <p className="text-xs font-medium">
                              {i === 0 ? "Today" : new Date(day.date).toLocaleDateString("en", { weekday: "short" })}
                            </p>
                            <div className="flex justify-center my-1">
                              {day.precipProbability > 50 ? (
                                <CloudRain className="h-5 w-5 text-blue-500" />
                              ) : day.precipProbability > 20 ? (
                                <CloudSun className="h-5 w-5 text-gray-500" />
                              ) : (
                                <Sun className="h-5 w-5 text-yellow-500" />
                              )}
                            </div>
                            <p className="text-xs font-bold">{day.maxTemp}°</p>
                            <p className="text-xs text-muted-foreground">{day.minTemp}°</p>
                            <p className="text-xs text-blue-500">{day.precipProbability}%</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Sunrise/Sunset for today */}
                  {liveWeather.forecast.length > 0 && (
                    <div className="flex justify-center gap-6 mt-3 pt-3 border-t">
                      <div className="flex items-center gap-2 text-sm">
                        <Sunrise className="h-4 w-4 text-orange-400" />
                        <span>
                          {new Date(liveWeather.forecast[0].sunrise).toLocaleTimeString("en", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Sunset className="h-4 w-4 text-orange-600" />
                        <span>
                          {new Date(liveWeather.forecast[0].sunset).toLocaleTimeString("en", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Input Form */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <Card className="max-w-4xl mx-auto mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                Get AI-Powered Crop Recommendations
              </CardTitle>
              <CardDescription>
                Enter your farm details to receive personalized crop recommendations based on current weather and market
                conditions
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-primary" />
                    Location *
                  </label>
                  <Select value={location} onValueChange={setLocation}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select your location" />
                    </SelectTrigger>
                    <SelectContent>
                      {markets.map((market) => (
                        <SelectItem key={market} value={market}>
                          {market}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {weatherLoading && (
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <Loader2 className="h-3 w-3 animate-spin" />
                      Loading live weather...
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Soil Type</label>
                  <Select value={soilType} onValueChange={setSoilType}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select soil type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="alluvial">Alluvial Soil</SelectItem>
                      <SelectItem value="black">Black Soil (Regur)</SelectItem>
                      <SelectItem value="red">Red Soil</SelectItem>
                      <SelectItem value="laterite">Laterite Soil</SelectItem>
                      <SelectItem value="sandy">Sandy Soil</SelectItem>
                      <SelectItem value="clay">Clay Soil</SelectItem>
                      <SelectItem value="loamy">Loamy Soil</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Farm Size</label>
                  <Select value={farmSize} onValueChange={setFarmSize}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select farm size" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="small">Small ({"<"} 2 acres)</SelectItem>
                      <SelectItem value="medium">Medium (2-5 acres)</SelectItem>
                      <SelectItem value="large">Large (5-10 acres)</SelectItem>
                      <SelectItem value="very-large">Very Large ({">"} 10 acres)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Irrigation Type</label>
                  <Select value={irrigationType} onValueChange={setIrrigationType}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select irrigation type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="rain-fed">Rain-fed</SelectItem>
                      <SelectItem value="canal">Canal Irrigation</SelectItem>
                      <SelectItem value="well">Well/Borewell</SelectItem>
                      <SelectItem value="drip">Drip Irrigation</SelectItem>
                      <SelectItem value="sprinkler">Sprinkler System</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {error && (
                <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-600 dark:text-red-400 text-sm">
                  {error}
                </div>
              )}

              <Button onClick={getRecommendations} disabled={loading || !location} className="w-full" size="lg">
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Analyzing Weather & Market Data...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-4 w-4" />
                    Get Crop Recommendations
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </motion.div>

        {/* Results Section */}
        <AnimatePresence>
          {plannerData && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-6xl mx-auto space-y-6"
            >
              {/* Weather Summary from AI Analysis */}
              <Card className="border-2 border-blue-200 dark:border-blue-800">
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Cloud className="h-5 w-5 text-blue-600" />
                    Weather Analysis for {plannerData.location}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="flex items-center gap-3 p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                      <Thermometer className="h-8 w-8 text-orange-500" />
                      <div>
                        <p className="text-2xl font-bold">{plannerData.weatherData.current.temperature}°C</p>
                        <p className="text-xs text-muted-foreground">Temperature</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                      <Droplets className="h-8 w-8 text-blue-500" />
                      <div>
                        <p className="text-2xl font-bold">{plannerData.weatherData.current.humidity}%</p>
                        <p className="text-xs text-muted-foreground">Humidity</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-cyan-50 dark:bg-cyan-900/20 rounded-lg">
                      <Cloud className="h-8 w-8 text-cyan-500" />
                      <div>
                        <p className="text-2xl font-bold">{plannerData.weatherData.current.precipitation}mm</p>
                        <p className="text-xs text-muted-foreground">Precipitation</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                      <Sun className="h-8 w-8 text-green-500" />
                      <div>
                        <p className="text-2xl font-bold">{plannerData.season.split(" ")[0]}</p>
                        <p className="text-xs text-muted-foreground">Season</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Best Planting Window */}
              <Card className="border-2 border-green-200 dark:border-green-800 bg-green-50/50 dark:bg-green-900/10">
                <CardContent className="py-4">
                  <div className="flex items-center justify-center gap-3">
                    <Calendar className="h-6 w-6 text-green-600" />
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground">Best Planting Window</p>
                      <p className="text-lg font-bold text-green-700 dark:text-green-400">
                        {plannerData.bestPlantingWindow}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Top Recommendations */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-green-600" />
                    Recommended Crops for You
                  </CardTitle>
                  <CardDescription>
                    Based on current weather, soil type, and market conditions in {plannerData.location}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4">
                    {plannerData.topRecommendations.map((crop, index) => (
                      <motion.div
                        key={crop.cropName}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        <Card
                          className={`border-2 ${index === 0 ? "border-green-400 bg-green-50/50 dark:bg-green-900/10" : ""}`}
                        >
                          <CardContent className="p-4">
                            <div className="flex flex-col md:flex-row md:items-center gap-4">
                              <div className="flex items-center gap-3 flex-shrink-0">
                                <span className="text-4xl">{crop.cropEmoji}</span>
                                <div>
                                  <h3 className="font-bold text-lg">{crop.cropName}</h3>
                                  {index === 0 && <Badge className="bg-green-600">Top Pick</Badge>}
                                </div>
                              </div>

                              <div className="flex-grow space-y-2">
                                <div className="flex items-center gap-2">
                                  <span className="text-sm text-muted-foreground">Suitability:</span>
                                  <Progress value={crop.suitabilityScore} className="flex-grow h-2" />
                                  <span className="font-bold text-green-600">{crop.suitabilityScore}%</span>
                                </div>

                                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                                  <div>
                                    <span className="text-muted-foreground">Yield:</span>
                                    <p className="font-medium">{crop.expectedYield}</p>
                                  </div>
                                  <div>
                                    <span className="text-muted-foreground">Duration:</span>
                                    <p className="font-medium">{crop.growingPeriod}</p>
                                  </div>
                                  <div>
                                    <span className="text-muted-foreground">Water:</span>
                                    <p className="font-medium">{crop.waterRequirement}</p>
                                  </div>
                                  <div>
                                    <span className="text-muted-foreground">Profit:</span>
                                    <p className="font-medium text-green-600">{crop.estimatedProfit}</p>
                                  </div>
                                </div>

                                <div className="flex flex-wrap gap-1 mt-2">
                                  {crop.reasons.map((reason, i) => (
                                    <Badge key={i} variant="secondary" className="text-xs">
                                      <CheckCircle className="h-3 w-3 mr-1" />
                                      {reason}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Crops to Avoid */}
              <Card className="border-amber-200 dark:border-amber-800">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-amber-600">
                    <AlertTriangle className="h-5 w-5" />
                    Crops to Avoid Right Now
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-3">
                    {plannerData.avoidCrops.map((crop, index) => (
                      <div
                        key={index}
                        className="flex items-start gap-3 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg"
                      >
                        <span className="text-2xl">{crop.cropEmoji}</span>
                        <div>
                          <p className="font-semibold">{crop.cropName}</p>
                          <p className="text-sm text-muted-foreground">{crop.reason}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Weather Analysis & Tips */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <Cloud className="h-5 w-5 text-blue-600" />
                      Weather Analysis
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm text-muted-foreground">{plannerData.weatherAnalysis.summary}</p>

                    <div>
                      <p className="text-sm font-semibold text-green-600 mb-2">Favorable Factors:</p>
                      <ul className="space-y-1">
                        {plannerData.weatherAnalysis.favorableFactors.map((factor, i) => (
                          <li key={i} className="text-sm flex items-start gap-2">
                            <span className="text-green-500">+</span>
                            {factor}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <p className="text-sm font-semibold text-amber-600 mb-2">Challenges:</p>
                      <ul className="space-y-1">
                        {plannerData.weatherAnalysis.challenges.map((challenge, i) => (
                          <li key={i} className="text-sm flex items-start gap-2">
                            <span className="text-amber-500">!</span>
                            {challenge}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <Leaf className="h-5 w-5 text-green-600" />
                      Planting Tips
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {plannerData.plantingTips.map((tip, i) => (
                        <li key={i} className="text-sm flex items-start gap-2">
                          <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
                          {tip}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </div>

              {plannerData.isFallback && (
                <div className="text-center text-sm text-muted-foreground">
                  Note: These are general recommendations. For best results, ensure your Gemini API key is configured.
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  )
}
