"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import {
  Brain,
  Loader2,
  AlertCircle,
  CheckCircle2,
  XCircle,
  TrendingUp,
  Cloud,
  Users,
  Truck,
  Calendar,
  Target,
  Clock,
  Shield,
  Warehouse,
  Lightbulb,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
} from "lucide-react"
import { motion } from "framer-motion"

interface KeyPoint {
  title: string
  description: string
  type: "positive" | "negative" | "neutral"
}

interface ParsedData {
  decision: string
  confidence: number
  summary: string
  keyPoints: KeyPoint[]
  riskFactors: string[]
  optimalTiming: string
  profitPotential: string
  marketTrend: "bullish" | "bearish" | "stable"
  demandLevel: "high" | "medium" | "low"
  supplyLevel: "high" | "medium" | "low"
  seasonalFactor: string
  storageAdvice: string
  alternativeStrategy: string
}

interface GeminiRecommendationProps {
  commodity: string
  market: string
  currentPrice: number
  predictedPrice: number
  horizon: number
  transaction: string
  weatherData?: any
  marketInsights?: string[]
}

export function GeminiRecommendation({
  commodity,
  market,
  currentPrice,
  predictedPrice,
  horizon,
  transaction,
  weatherData,
  marketInsights,
}: GeminiRecommendationProps) {
  const [recommendation, setRecommendation] = useState<string | null>(null)
  const [parsedData, setParsedData] = useState<ParsedData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchRecommendation()
  }, [commodity, market, transaction])

  const fetchRecommendation = async () => {
    try {
      setIsLoading(true)
      setError(null)

      const response = await fetch("/api/gemini-analysis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          commodity,
          market,
          currentPrice,
          predictedPrice,
          horizon,
          transaction,
          weatherData,
          marketInsights,
        }),
      })

      if (!response.ok) throw new Error("Failed to fetch recommendation")

      const data = await response.json()
      setRecommendation(data.recommendation)
      setParsedData(data.parsedData)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate recommendation")
      console.error("Recommendation error:", err)
    } finally {
      setIsLoading(false)
    }
  }

  const getKeyPointIcon = (index: number) => {
    const icons = [TrendingUp, Cloud, Users, Truck, Calendar, Target]
    const Icon = icons[index % icons.length]
    return Icon
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case "positive":
        return "text-green-600 bg-green-100 dark:bg-green-900/30"
      case "negative":
        return "text-red-600 bg-red-100 dark:bg-red-900/30"
      default:
        return "text-yellow-600 bg-yellow-100 dark:bg-yellow-900/30"
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "positive":
        return <ArrowUpRight className="h-4 w-4" />
      case "negative":
        return <ArrowDownRight className="h-4 w-4" />
      default:
        return <Minus className="h-4 w-4" />
    }
  }

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case "bullish":
        return "text-green-600"
      case "bearish":
        return "text-red-600"
      default:
        return "text-yellow-600"
    }
  }

  const getLevelColor = (level: string) => {
    switch (level) {
      case "high":
        return "bg-green-500"
      case "low":
        return "bg-red-500"
      default:
        return "bg-yellow-500"
    }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
      <Card className="bg-card/80 backdrop-blur-sm border-primary/20">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Brain className="h-5 w-5 text-primary" />
              <CardTitle>Gemini AI Recommendation</CardTitle>
            </div>
            <Badge variant={transaction === "buy" ? "default" : "secondary"}>
              {transaction === "buy" ? "PURCHASE" : "SELL"}
            </Badge>
          </div>
          <CardDescription>
            AI-powered analysis for {commodity} in {market} ({horizon} day forecast)
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-primary mr-2" />
              <span className="text-muted-foreground">Analyzing market data with Gemini AI...</span>
            </div>
          ) : error ? (
            <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-destructive">Analysis Error</p>
                <p className="text-sm text-muted-foreground">{error}</p>
                <Button onClick={fetchRecommendation} variant="outline" size="sm" className="mt-2 bg-transparent">
                  Retry
                </Button>
              </div>
            </div>
          ) : parsedData ? (
            <div className="space-y-6">
              <div
                className={`p-4 rounded-lg border-2 ${
                  parsedData.decision === "YES"
                    ? "bg-green-50 border-green-300 dark:bg-green-900/20 dark:border-green-700"
                    : parsedData.decision === "NO"
                      ? "bg-red-50 border-red-300 dark:bg-red-900/20 dark:border-red-700"
                      : "bg-yellow-50 border-yellow-300 dark:bg-yellow-900/20 dark:border-yellow-700"
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    {parsedData.decision === "YES" ? (
                      <CheckCircle2 className="h-8 w-8 text-green-600" />
                    ) : parsedData.decision === "NO" ? (
                      <XCircle className="h-8 w-8 text-red-600" />
                    ) : (
                      <AlertCircle className="h-8 w-8 text-yellow-600" />
                    )}
                    <div>
                      <h3 className="text-xl font-bold">
                        {parsedData.decision === "YES"
                          ? `Recommended to ${transaction === "buy" ? "PURCHASE" : "SELL"}`
                          : parsedData.decision === "NO"
                            ? `Not Recommended to ${transaction === "buy" ? "PURCHASE" : "SELL"}`
                            : "Hold for Now"}
                      </h3>
                      <p className="text-sm text-muted-foreground">{parsedData.summary}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-bold">{parsedData.confidence}%</p>
                    <p className="text-xs text-muted-foreground">Confidence</p>
                  </div>
                </div>
                <Progress value={parsedData.confidence} className="h-2" />
              </div>

              <div>
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <Lightbulb className="h-4 w-4 text-primary" />
                  Key Analysis Points
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {parsedData.keyPoints.map((point, index) => {
                    const Icon = getKeyPointIcon(index)
                    return (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className={`p-3 rounded-lg border ${getTypeColor(point.type)}`}
                      >
                        <div className="flex items-start gap-2">
                          <Icon className="h-4 w-4 mt-0.5 flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1 mb-1">
                              <p className="font-medium text-sm truncate">{point.title}</p>
                              {getTypeIcon(point.type)}
                            </div>
                            <p className="text-xs opacity-80 line-clamp-2">{point.description}</p>
                          </div>
                        </div>
                      </motion.div>
                    )
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="p-3 bg-secondary/50 rounded-lg text-center">
                  <TrendingUp className={`h-5 w-5 mx-auto mb-1 ${getTrendColor(parsedData.marketTrend)}`} />
                  <p className="text-xs text-muted-foreground">Market Trend</p>
                  <p className={`font-semibold capitalize ${getTrendColor(parsedData.marketTrend)}`}>
                    {parsedData.marketTrend}
                  </p>
                </div>
                <div className="p-3 bg-secondary/50 rounded-lg text-center">
                  <Users className="h-5 w-5 mx-auto mb-1 text-primary" />
                  <p className="text-xs text-muted-foreground">Demand Level</p>
                  <div className="flex items-center justify-center gap-1">
                    <div className={`h-2 w-2 rounded-full ${getLevelColor(parsedData.demandLevel)}`} />
                    <p className="font-semibold capitalize">{parsedData.demandLevel}</p>
                  </div>
                </div>
                <div className="p-3 bg-secondary/50 rounded-lg text-center">
                  <Truck className="h-5 w-5 mx-auto mb-1 text-primary" />
                  <p className="text-xs text-muted-foreground">Supply Level</p>
                  <div className="flex items-center justify-center gap-1">
                    <div className={`h-2 w-2 rounded-full ${getLevelColor(parsedData.supplyLevel)}`} />
                    <p className="font-semibold capitalize">{parsedData.supplyLevel}</p>
                  </div>
                </div>
                <div className="p-3 bg-secondary/50 rounded-lg text-center">
                  <Target className="h-5 w-5 mx-auto mb-1 text-primary" />
                  <p className="text-xs text-muted-foreground">Profit Potential</p>
                  <p className="font-semibold text-xs">{parsedData.profitPotential}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-3 bg-primary/5 rounded-lg border border-primary/10">
                  <div className="flex items-center gap-2 mb-2">
                    <Clock className="h-4 w-4 text-primary" />
                    <p className="font-medium text-sm">Optimal Timing</p>
                  </div>
                  <p className="text-sm text-muted-foreground">{parsedData.optimalTiming}</p>
                </div>
                <div className="p-3 bg-primary/5 rounded-lg border border-primary/10">
                  <div className="flex items-center gap-2 mb-2">
                    <Calendar className="h-4 w-4 text-primary" />
                    <p className="font-medium text-sm">Seasonal Factor</p>
                  </div>
                  <p className="text-sm text-muted-foreground">{parsedData.seasonalFactor}</p>
                </div>
                <div className="p-3 bg-primary/5 rounded-lg border border-primary/10">
                  <div className="flex items-center gap-2 mb-2">
                    <Warehouse className="h-4 w-4 text-primary" />
                    <p className="font-medium text-sm">Storage Advice</p>
                  </div>
                  <p className="text-sm text-muted-foreground">{parsedData.storageAdvice}</p>
                </div>
                <div className="p-3 bg-primary/5 rounded-lg border border-primary/10">
                  <div className="flex items-center gap-2 mb-2">
                    <Lightbulb className="h-4 w-4 text-primary" />
                    <p className="font-medium text-sm">Alternative Strategy</p>
                  </div>
                  <p className="text-sm text-muted-foreground">{parsedData.alternativeStrategy}</p>
                </div>
              </div>

              <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
                <div className="flex items-center gap-2 mb-2">
                  <Shield className="h-4 w-4 text-red-600" />
                  <p className="font-medium text-sm text-red-700 dark:text-red-400">Risk Factors</p>
                </div>
                <ul className="space-y-1">
                  {parsedData.riskFactors.map((risk, index) => (
                    <li key={index} className="text-sm text-red-600 dark:text-red-400 flex items-start gap-2">
                      <span className="text-red-400">•</span>
                      {risk}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="p-3 bg-secondary/50 rounded-lg">
                  <p className="text-muted-foreground text-xs mb-1">Current Price</p>
                  <p className="font-semibold text-lg">₹{currentPrice.toFixed(2)}</p>
                </div>
                <div className="p-3 bg-secondary/50 rounded-lg">
                  <p className="text-muted-foreground text-xs mb-1">Predicted Price</p>
                  <p className="font-semibold text-lg">₹{predictedPrice.toFixed(2)}</p>
                </div>
              </div>

              <Button
                onClick={fetchRecommendation}
                variant="outline"
                className="w-full bg-transparent"
                disabled={isLoading}
              >
                Refresh Analysis
              </Button>
            </div>
          ) : (
            // Fallback to text display if no parsed data
            <div className="space-y-4">
              <div className="flex items-start gap-3 p-4 bg-primary/5 rounded-lg border border-primary/10">
                <AlertCircle className="h-6 w-6 text-yellow-600" />
                <div className="flex-1">
                  <p className="text-sm whitespace-pre-wrap leading-relaxed text-foreground">{recommendation}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="p-3 bg-secondary/50 rounded-lg">
                  <p className="text-muted-foreground text-xs mb-1">Current Price</p>
                  <p className="font-semibold">₹{currentPrice.toFixed(2)}</p>
                </div>
                <div className="p-3 bg-secondary/50 rounded-lg">
                  <p className="text-muted-foreground text-xs mb-1">Predicted Price</p>
                  <p className="font-semibold">₹{predictedPrice.toFixed(2)}</p>
                </div>
              </div>

              <Button
                onClick={fetchRecommendation}
                variant="outline"
                className="w-full bg-transparent"
                disabled={isLoading}
              >
                Refresh Analysis
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  )
}
