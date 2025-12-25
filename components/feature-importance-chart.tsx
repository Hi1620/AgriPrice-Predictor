"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { BarChart3, TrendingUp, Cloud, Calendar, MapPin, Activity } from "lucide-react"
import { motion } from "framer-motion"

interface FeatureImportance {
  feature: string
  importance: number
  description: string
  category: "historical" | "weather" | "seasonal" | "market"
}

interface FeatureImportanceChartProps {
  data: Record<string, number>
  commodity?: string
}

const featureDescriptions: Record<string, { description: string; category: FeatureImportance["category"] }> = {
  historical_prices: { description: "Past price patterns and trends", category: "historical" },
  seasonal_trends: { description: "Seasonal price variations", category: "seasonal" },
  weather_temperature: { description: "Temperature impact on crops", category: "weather" },
  weather_rainfall: { description: "Rainfall and irrigation effects", category: "weather" },
  market_arrivals: { description: "Supply quantity in markets", category: "market" },
  regional_demand: { description: "Local consumption patterns", category: "market" },
  price_lag_7: { description: "Price from 7 days ago", category: "historical" },
  price_lag_30: { description: "Price from 30 days ago", category: "historical" },
  humidity: { description: "Air humidity levels", category: "weather" },
  drought_stress: { description: "Water stress conditions", category: "weather" },
  heat_stress: { description: "Temperature stress on crops", category: "weather" },
  soil_moisture: { description: "Soil water content", category: "weather" },
}

const getCategoryIcon = (category: string) => {
  switch (category) {
    case "historical":
      return <TrendingUp className="h-4 w-4" />
    case "weather":
      return <Cloud className="h-4 w-4" />
    case "seasonal":
      return <Calendar className="h-4 w-4" />
    case "market":
      return <MapPin className="h-4 w-4" />
    default:
      return <Activity className="h-4 w-4" />
  }
}

const getCategoryColor = (category: string) => {
  switch (category) {
    case "historical":
      return "bg-blue-100 text-blue-800 border-blue-200"
    case "weather":
      return "bg-green-100 text-green-800 border-green-200"
    case "seasonal":
      return "bg-purple-100 text-purple-800 border-purple-200"
    case "market":
      return "bg-orange-100 text-orange-800 border-orange-200"
    default:
      return "bg-gray-100 text-gray-800 border-gray-200"
  }
}

export function FeatureImportanceChart({ data, commodity }: FeatureImportanceChartProps) {
  // Convert data to feature importance array and sort by importance
  const features: FeatureImportance[] = Object.entries(data)
    .map(([feature, importance]) => ({
      feature,
      importance: importance * 100, // Convert to percentage
      description: featureDescriptions[feature]?.description || "Model feature",
      category: featureDescriptions[feature]?.category || "market",
    }))
    .sort((a, b) => b.importance - a.importance)

  const maxImportance = Math.max(...features.map((f) => f.importance))

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5" />
          Feature Importance
          {commodity && (
            <Badge variant="outline" className="ml-2">
              {commodity}
            </Badge>
          )}
        </CardTitle>
        <p className="text-sm text-muted-foreground">Factors influencing price predictions (ranked by impact)</p>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {features.map((feature, index) => (
            <motion.div
              key={feature.feature}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="space-y-2"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className={`${getCategoryColor(feature.category)} text-xs`}>
                    {getCategoryIcon(feature.category)}
                    <span className="ml-1 capitalize">{feature.category}</span>
                  </Badge>
                  <span className="font-medium text-sm">
                    {feature.feature.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())}
                  </span>
                </div>
                <span className="text-sm font-semibold text-primary">{feature.importance.toFixed(1)}%</span>
              </div>

              <div className="space-y-1">
                <Progress value={(feature.importance / maxImportance) * 100} className="h-2" />
                <p className="text-xs text-muted-foreground">{feature.description}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Summary Statistics */}
        <div className="mt-6 pt-4 border-t">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="text-center">
              <div className="text-lg font-bold text-primary">{features.length}</div>
              <div className="text-muted-foreground">Features</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-primary">{features[0]?.importance.toFixed(1)}%</div>
              <div className="text-muted-foreground">Top Factor</div>
            </div>
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="mt-4 space-y-2">
          <h4 className="text-sm font-medium">Category Breakdown</h4>
          {["historical", "weather", "seasonal", "market"].map((category) => {
            const categoryFeatures = features.filter((f) => f.category === category)
            const categoryImportance = categoryFeatures.reduce((sum, f) => sum + f.importance, 0)

            if (categoryFeatures.length === 0) return null

            return (
              <div key={category} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1">
                  {getCategoryIcon(category)}
                  <span className="capitalize">{category}</span>
                </div>
                <span className="font-medium">
                  {categoryImportance.toFixed(1)}% ({categoryFeatures.length} features)
                </span>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
