import { type NextRequest, NextResponse } from "next/server"

// Enhanced mock prediction data with feature importance
const generatePredictionData = (commodity: string, market: string, horizon: string) => {
  const basePrice =
    {
      Tomato: 45,
      Onion: 28,
      Potato: 22,
      Carrot: 35,
      Cabbage: 18,
    }[commodity] || 30

  const marketMultiplier =
    {
      Bangalore: 1.0,
      Delhi: 1.15,
      Chennai: 0.95,
      Mumbai: 1.08,
      Kolkata: 0.92,
    }[market] || 1.0

  const days = Number.parseInt(horizon)
  const predictions = []
  const featureImportance = [
    { feature: "Historical Price Trend", importance: 0.35, description: "Past price patterns and seasonality" },
    { feature: "Weather Conditions", importance: 0.28, description: "Temperature, rainfall, and humidity impact" },
    { feature: "Market Demand", importance: 0.18, description: "Regional consumption patterns" },
    { feature: "Supply Chain", importance: 0.12, description: "Transportation and storage factors" },
    { feature: "Seasonal Factors", importance: 0.07, description: "Harvest cycles and festivals" },
  ]

  for (let i = 0; i <= days; i++) {
    const date = new Date()
    date.setDate(date.getDate() + i)

    // Add some realistic price variation
    const variation = Math.sin(i * 0.1) * 0.1 + Math.random() * 0.2 - 0.1
    const trendFactor = 1 + i * 0.002 // Slight upward trend
    const price = Math.round(basePrice * marketMultiplier * trendFactor * (1 + variation))

    predictions.push({
      date: date.toISOString().split("T")[0],
      price: price,
      confidence: Math.max(0.7, 0.95 - i * 0.01), // Decreasing confidence over time
      factors: {
        weather_impact: Math.random() * 0.2 - 0.1,
        demand_factor: Math.random() * 0.15 - 0.075,
        supply_factor: Math.random() * 0.1 - 0.05,
      },
    })
  }

  return {
    commodity,
    market,
    horizon: days,
    predictions,
    feature_importance: featureImportance,
    model_accuracy: 0.87,
    last_updated: new Date().toISOString(),
    weather_alert: days > 7 ? "Monsoon season may affect prices in week 2" : null,
    market_insights: [
      `${commodity} prices in ${market} show ${predictions[predictions.length - 1].price > predictions[0].price ? "upward" : "downward"} trend`,
      `Weather conditions are ${Math.random() > 0.5 ? "favorable" : "challenging"} for ${commodity} cultivation`,
      `Market demand is ${Math.random() > 0.5 ? "strong" : "moderate"} in ${market} region`,
    ],
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const commodity = searchParams.get("commodity")
  const market = searchParams.get("market")
  const horizon = searchParams.get("horizon")

  if (!commodity || !market || !horizon) {
    return NextResponse.json(
      {
        error: "Missing required parameters: commodity, market, and horizon",
      },
      { status: 400 },
    )
  }

  // Simulate API processing time
  await new Promise((resolve) => setTimeout(resolve, 1000))

  const predictionData = generatePredictionData(commodity, market, horizon)

  return NextResponse.json(predictionData)
}
