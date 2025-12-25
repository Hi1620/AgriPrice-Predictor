"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Cloud, CloudRain, Sun, Thermometer, Droplets, Wind, Eye, AlertTriangle } from "lucide-react"
import { motion } from "framer-motion"

interface WeatherData {
  city: string
  temperature: number
  humidity: number
  rainfall: number
  wind_speed: number
  pressure: number
  uv_index: number
  visibility: number
  description: string
  heat_index: number
  agricultural_suitability: string
  heat_stress_index: number
  drought_stress_index: number
  soil_moisture_index: number
}

interface WeatherWidgetProps {
  city: string
  commodity?: string
}

export function WeatherWidget({ city, commodity }: WeatherWidgetProps) {
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchWeatherData()
  }, [city])

  const fetchWeatherData = async () => {
    try {
      setIsLoading(true)
      setError(null)

      // Mock weather data for demonstration
      const mockWeatherData: WeatherData = {
        city,
        temperature: 28.5 + Math.random() * 5,
        humidity: 65 + Math.random() * 20,
        rainfall: Math.random() * 10,
        wind_speed: 12 + Math.random() * 8,
        pressure: 1013 + Math.random() * 10,
        uv_index: Math.floor(Math.random() * 11),
        visibility: 8 + Math.random() * 7,
        description: ["Clear sky", "Few clouds", "Scattered clouds", "Light rain"][Math.floor(Math.random() * 4)],
        heat_index: 30 + Math.random() * 5,
        agricultural_suitability: ["excellent", "good", "moderate", "poor"][Math.floor(Math.random() * 4)],
        heat_stress_index: Math.random() * 0.8,
        drought_stress_index: Math.random() * 0.6,
        soil_moisture_index: 0.3 + Math.random() * 0.7,
      }

      setWeatherData(mockWeatherData)
    } catch (err) {
      setError("Failed to fetch weather data")
    } finally {
      setIsLoading(false)
    }
  }

  const getWeatherIcon = (description: string, temp: number) => {
    if (description.includes("rain")) return <CloudRain className="h-8 w-8 text-blue-500" />
    if (description.includes("cloud")) return <Cloud className="h-8 w-8 text-gray-500" />
    return <Sun className="h-8 w-8 text-yellow-500" />
  }

  const getSuitabilityColor = (suitability: string) => {
    switch (suitability) {
      case "excellent":
        return "bg-green-100 text-green-800 border-green-200"
      case "good":
        return "bg-blue-100 text-blue-800 border-blue-200"
      case "moderate":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "poor":
        return "bg-red-100 text-red-800 border-red-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  const getStressLevel = (value: number) => {
    if (value < 0.3) return { level: "Low", color: "text-green-600" }
    if (value < 0.6) return { level: "Moderate", color: "text-yellow-600" }
    return { level: "High", color: "text-red-600" }
  }

  if (isLoading) {
    return (
      <Card className="h-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Cloud className="h-5 w-5" />
            Weather Conditions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-muted rounded w-3/4"></div>
            <div className="h-4 bg-muted rounded w-1/2"></div>
            <div className="h-4 bg-muted rounded w-2/3"></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error || !weatherData) {
    return (
      <Card className="h-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-destructive" />
            Weather Data Unavailable
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">{error || "Unable to load weather data"}</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
      <Card className="h-full">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {getWeatherIcon(weatherData.description, weatherData.temperature)}
              <div>
                <div className="text-lg font-semibold">{weatherData.city}</div>
                <div className="text-sm text-muted-foreground">{weatherData.description}</div>
              </div>
            </div>
            <Badge className={getSuitabilityColor(weatherData.agricultural_suitability)}>
              {weatherData.agricultural_suitability}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Main Weather Metrics */}
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center gap-3">
              <Thermometer className="h-5 w-5 text-red-500" />
              <div>
                <div className="text-2xl font-bold">{weatherData.temperature.toFixed(1)}°C</div>
                <div className="text-xs text-muted-foreground">Temperature</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Droplets className="h-5 w-5 text-blue-500" />
              <div>
                <div className="text-2xl font-bold">{weatherData.humidity.toFixed(0)}%</div>
                <div className="text-xs text-muted-foreground">Humidity</div>
              </div>
            </div>
          </div>

          {/* Additional Metrics */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex items-center gap-2">
              <CloudRain className="h-4 w-4 text-blue-400" />
              <span>{weatherData.rainfall.toFixed(1)}mm rainfall</span>
            </div>
            <div className="flex items-center gap-2">
              <Wind className="h-4 w-4 text-gray-500" />
              <span>{weatherData.wind_speed.toFixed(1)} km/h wind</span>
            </div>
            <div className="flex items-center gap-2">
              <Eye className="h-4 w-4 text-gray-400" />
              <span>{weatherData.visibility.toFixed(1)}km visibility</span>
            </div>
            <div className="flex items-center gap-2">
              <Sun className="h-4 w-4 text-yellow-500" />
              <span>UV Index: {weatherData.uv_index}</span>
            </div>
          </div>

          {/* Agricultural Impact */}
          {commodity && (
            <div className="space-y-3 pt-4 border-t">
              <h4 className="font-medium text-sm">Agricultural Impact for {commodity}</h4>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Heat Stress</span>
                  <span className={`text-sm font-medium ${getStressLevel(weatherData.heat_stress_index).color}`}>
                    {getStressLevel(weatherData.heat_stress_index).level}
                  </span>
                </div>
                <Progress value={weatherData.heat_stress_index * 100} className="h-2" />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Drought Stress</span>
                  <span className={`text-sm font-medium ${getStressLevel(weatherData.drought_stress_index).color}`}>
                    {getStressLevel(weatherData.drought_stress_index).level}
                  </span>
                </div>
                <Progress value={weatherData.drought_stress_index * 100} className="h-2" />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Soil Moisture</span>
                  <span className="text-sm font-medium text-blue-600">
                    {(weatherData.soil_moisture_index * 100).toFixed(0)}%
                  </span>
                </div>
                <Progress value={weatherData.soil_moisture_index * 100} className="h-2" />
              </div>
            </div>
          )}

          {/* Heat Index */}
          <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-2">
              <Thermometer className="h-4 w-4 text-orange-500" />
              <span className="text-sm font-medium">Feels like</span>
            </div>
            <span className="text-lg font-bold text-orange-600">{weatherData.heat_index.toFixed(1)}°C</span>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}
