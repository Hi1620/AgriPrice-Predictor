"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Download, FileText, BarChart3, Cloud, MapPin } from "lucide-react"

interface CSVExportButtonProps {
  data: {
    predictions?: any[]
    marketComparison?: any[]
    weatherData?: any
    featureImportance?: Record<string, number>
  }
  commodity: string
  market: string
  onExportComplete?: (type: string) => void
}

export function CSVExportButton({ data, commodity, market, onExportComplete }: CSVExportButtonProps) {
  const [isExporting, setIsExporting] = useState(false)

  const exportPredictions = () => {
    if (!data.predictions?.length) return

    const headers = ["Date", "Predicted Price", "Confidence", "Market", "Commodity"]
    const csvData = [
      headers.join(","),
      ...data.predictions.map((row) =>
        [row.date, row.predicted_price || row.price, row.confidence || "N/A", market, commodity].join(","),
      ),
    ].join("\n")

    downloadCSV(csvData, `${commodity}-predictions-${market}-${new Date().toISOString().split("T")[0]}.csv`)
    onExportComplete?.("predictions")
  }

  const exportMarketComparison = () => {
    if (!data.marketComparison?.length) return

    const headers = ["Market", "State", "District", "Current Price", "Previous Price", "Change %", "Arrivals", "Trend"]
    const csvData = [
      headers.join(","),
      ...data.marketComparison.map((row) =>
        [
          row.market,
          row.state,
          row.district,
          row.current_price,
          row.previous_price,
          row.price_change_percent,
          row.arrivals,
          row.trend,
        ].join(","),
      ),
    ].join("\n")

    downloadCSV(csvData, `${commodity}-market-comparison-${new Date().toISOString().split("T")[0]}.csv`)
    onExportComplete?.("market-comparison")
  }

  const exportWeatherData = () => {
    if (!data.weatherData) return

    const headers = [
      "City",
      "Temperature",
      "Humidity",
      "Rainfall",
      "Wind Speed",
      "Pressure",
      "Agricultural Suitability",
      "Heat Stress",
      "Drought Stress",
    ]
    const csvData = [
      headers.join(","),
      [
        data.weatherData.city,
        data.weatherData.temperature,
        data.weatherData.humidity,
        data.weatherData.rainfall,
        data.weatherData.wind_speed,
        data.weatherData.pressure,
        data.weatherData.agricultural_suitability,
        data.weatherData.heat_stress_index,
        data.weatherData.drought_stress_index,
      ].join(","),
    ].join("\n")

    downloadCSV(
      csvData,
      `${commodity}-weather-data-${data.weatherData.city}-${new Date().toISOString().split("T")[0]}.csv`,
    )
    onExportComplete?.("weather")
  }

  const exportFeatureImportance = () => {
    if (!data.featureImportance || Object.keys(data.featureImportance).length === 0) return

    const headers = ["Feature", "Importance", "Commodity", "Market"]
    const csvData = [
      headers.join(","),
      ...Object.entries(data.featureImportance).map(([feature, importance]) =>
        [
          feature.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase()),
          (importance * 100).toFixed(2),
          commodity,
          market,
        ].join(","),
      ),
    ].join("\n")

    downloadCSV(csvData, `${commodity}-feature-importance-${market}-${new Date().toISOString().split("T")[0]}.csv`)
    onExportComplete?.("feature-importance")
  }

  const exportAll = () => {
    setIsExporting(true)

    // Export all available data
    if (data.predictions?.length) exportPredictions()
    if (data.marketComparison?.length) exportMarketComparison()
    if (data.weatherData) exportWeatherData()
    if (data.featureImportance) exportFeatureImportance()

    setTimeout(() => {
      setIsExporting(false)
      onExportComplete?.("all")
    }, 1000)
  }

  const downloadCSV = (csvContent: string, filename: string) => {
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" disabled={isExporting}>
          <Download className="h-4 w-4 mr-2" />
          {isExporting ? "Exporting..." : "Export Data"}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuItem onClick={exportPredictions} disabled={!data.predictions?.length}>
          <FileText className="h-4 w-4 mr-2" />
          Price Predictions
        </DropdownMenuItem>
        <DropdownMenuItem onClick={exportMarketComparison} disabled={!data.marketComparison?.length}>
          <MapPin className="h-4 w-4 mr-2" />
          Market Comparison
        </DropdownMenuItem>
        <DropdownMenuItem onClick={exportWeatherData} disabled={!data.weatherData}>
          <Cloud className="h-4 w-4 mr-2" />
          Weather Data
        </DropdownMenuItem>
        <DropdownMenuItem onClick={exportFeatureImportance} disabled={!data.featureImportance}>
          <BarChart3 className="h-4 w-4 mr-2" />
          Feature Importance
        </DropdownMenuItem>
        <DropdownMenuItem onClick={exportAll} className="font-medium">
          <Download className="h-4 w-4 mr-2" />
          Export All Data
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
