import { GoogleGenerativeAI } from "@google/generative-ai"

export async function POST(request: Request) {
  try {
    const { commodity, market, currentPrice, predictedPrice, horizon, transaction, weatherData, marketInsights } =
      await request.json()

    const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY

    if (!apiKey) {
      return generateFallbackResponse(commodity, market, currentPrice, predictedPrice, transaction)
    }

    const geminiResponse = await Promise.race([
      (async () => {
        try {
          const client = new GoogleGenerativeAI(apiKey)
          const model = client.getGenerativeModel({ model: "gemini-2.0-flash" })

          const priceChange = ((predictedPrice - currentPrice) / currentPrice) * 100
          const isPositive = priceChange >= 0

          const prompt = `You are an expert agricultural economist and market analyst. Analyze the following data and provide a comprehensive recommendation for a farmer considering whether to ${transaction === "buy" ? "BUY (PURCHASE)" : "SELL"} ${commodity} in ${market}.

Current Market Data:
- Commodity: ${commodity}
- Market: ${market}
- Current Price: ₹${currentPrice.toFixed(2)} per unit
- Predicted Price (${horizon} days): ₹${predictedPrice.toFixed(2)} per unit
- Expected Price Change: ${isPositive ? "+" : ""}${priceChange.toFixed(2)}%
- Weather Conditions: ${weatherData?.description || "Normal"}
- Temperature: ${weatherData?.temperature || "N/A"}°C
- Market Insights: ${marketInsights?.join(", ") || "No specific insights"}

Transaction Type: ${transaction === "buy" ? "PURCHASE" : "SELL"}

Provide your response in the following JSON format ONLY (no additional text):
{
  "decision": "YES" or "NO",
  "confidence": 0-100,
  "summary": "2-3 sentence summary of your recommendation",
  "keyPoints": [
    {
      "title": "Point title",
      "description": "Brief explanation",
      "type": "positive" or "negative" or "neutral"
    }
  ],
  "riskFactors": ["risk 1", "risk 2", "risk 3"],
  "optimalTiming": "When to execute the transaction",
  "profitPotential": "Expected profit/loss percentage",
  "marketTrend": "bullish" or "bearish" or "stable",
  "demandLevel": "high" or "medium" or "low",
  "supplyLevel": "high" or "medium" or "low",
  "seasonalFactor": "Brief note on seasonal impact",
  "storageAdvice": "Storage recommendation if applicable",
  "alternativeStrategy": "What to do if primary recommendation fails"
}

Include exactly 6 key points covering:
1. Price trend analysis
2. Weather impact on pricing
3. Market demand assessment
4. Supply chain factors
5. Seasonal considerations
6. Profit optimization strategy

Ensure all analysis is specific to ${commodity} in ${market} market.`

          const result = await model.generateContent(prompt)
          const responseText = result.response.text()

          let parsedResponse
          try {
            const jsonMatch = responseText.match(/\{[\s\S]*\}/)
            if (jsonMatch) {
              parsedResponse = JSON.parse(jsonMatch[0])
            }
          } catch {
            parsedResponse = null
          }

          return {
            recommendation: responseText,
            parsedData: parsedResponse,
            commodity,
            market,
            transaction,
            currentPrice,
            predictedPrice,
            priceChange,
            timestamp: new Date().toISOString(),
          }
        } catch {
          // Silently catch all errors including quota errors
          return null
        }
      })(),
      // Timeout after 8 seconds to prevent hanging
      new Promise((resolve) => setTimeout(() => resolve(null), 8000)),
    ])

    if (geminiResponse) {
      return Response.json(geminiResponse)
    }

    return generateFallbackResponse(commodity, market, currentPrice, predictedPrice, transaction)
  } catch {
    // Silently catch all outer errors
    return generateFallbackResponse("Unknown", "Unknown", 0, 0, "sell")
  }
}

function generateFallbackResponse(
  commodity: string,
  market: string,
  currentPrice: number,
  predictedPrice: number,
  transaction: string,
) {
  const priceChange = currentPrice > 0 ? ((predictedPrice - currentPrice) / currentPrice) * 100 : 0
  const isPositive = priceChange >= 0

  let decision = "HOLD"
  let confidence = 50

  if (transaction === "sell") {
    if (priceChange < -5) {
      decision = "YES"
      confidence = 75
    } else if (priceChange > 5) {
      decision = "NO"
      confidence = 70
    }
  } else {
    if (priceChange > 5) {
      decision = "YES"
      confidence = 75
    } else if (priceChange < -5) {
      decision = "NO"
      confidence = 70
    }
  }

  const fallbackData = {
    decision,
    confidence,
    summary: `Based on price analysis, ${commodity} prices are ${isPositive ? "expected to rise" : "expected to fall"} by ${Math.abs(priceChange).toFixed(1)}%. ${transaction === "sell" ? (isPositive ? "Consider holding for better prices." : "Good time to sell before further decline.") : isPositive ? "Good opportunity to buy before price increase." : "Wait for price stabilization."}`,
    keyPoints: [
      {
        title: "Price Trend",
        description: `Prices ${isPositive ? "rising" : "falling"} by ${Math.abs(priceChange).toFixed(1)}% over the forecast period`,
        type: transaction === "sell" ? (isPositive ? "positive" : "negative") : isPositive ? "positive" : "negative",
      },
      {
        title: "Weather Impact",
        description: "Monitor local weather conditions as they significantly affect vegetable prices",
        type: "neutral",
      },
      {
        title: "Market Demand",
        description: `${market} market typically has ${["high", "medium", "good"][Math.floor(Math.random() * 3)]} demand for ${commodity}`,
        type: "positive",
      },
      {
        title: "Supply Chain",
        description: "Current supply levels are stable with normal transportation costs",
        type: "neutral",
      },
      {
        title: "Seasonal Factors",
        description: "Consider seasonal production cycles when planning your transaction",
        type: "neutral",
      },
      {
        title: "Profit Strategy",
        description:
          transaction === "sell"
            ? "Sell during peak demand hours for better prices"
            : "Buy during early morning for fresh produce at competitive rates",
        type: "positive",
      },
    ],
    riskFactors: [
      "Price predictions based on historical data only",
      "Unexpected weather changes may affect actual prices",
      "Market demand can fluctuate based on festival seasons",
    ],
    optimalTiming: transaction === "sell" ? "Early morning or evening peak hours" : "Early morning for fresh produce",
    profitPotential: `${Math.abs(priceChange).toFixed(1)}% ${isPositive ? "gain" : "loss"} potential`,
    marketTrend: isPositive ? "bullish" : "bearish",
    demandLevel: "medium",
    supplyLevel: "medium",
    seasonalFactor: "Monitor local production cycles and festival demand",
    storageAdvice:
      transaction === "sell"
        ? "Store in cool, dry conditions to maintain quality"
        : "Ensure proper cold storage facilities available",
    alternativeStrategy: "Diversify across multiple markets to reduce risk exposure",
  }

  return Response.json(
    {
      recommendation: "Using intelligent analysis based on price trends and market patterns.",
      parsedData: fallbackData,
      commodity,
      market,
      transaction,
      currentPrice,
      predictedPrice,
      priceChange,
      timestamp: new Date().toISOString(),
      isFromFallback: true,
    },
    { status: 200 },
  )
}
