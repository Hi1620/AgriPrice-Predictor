import { type NextRequest, NextResponse } from "next/server"
import { GoogleGenerativeAI } from "@google/generative-ai"

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GENERATIVE_AI_API_KEY || "")

// Market coordinates for weather lookup
const marketCoordinates: Record<string, { lat: number; lon: number; state: string }> = {
  Bangalore: { lat: 12.9716, lon: 77.5946, state: "Karnataka" },
  Delhi: { lat: 28.6139, lon: 77.209, state: "Delhi" },
  Chennai: { lat: 13.0827, lon: 80.2707, state: "Tamil Nadu" },
  Mumbai: { lat: 19.076, lon: 72.8777, state: "Maharashtra" },
  Kolkata: { lat: 22.5726, lon: 88.3639, state: "West Bengal" },
  Hyderabad: { lat: 17.385, lon: 78.4867, state: "Telangana" },
  Pune: { lat: 18.5204, lon: 73.8567, state: "Maharashtra" },
  Ahmedabad: { lat: 23.0225, lon: 72.5714, state: "Gujarat" },
  Jaipur: { lat: 26.9124, lon: 75.7873, state: "Rajasthan" },
  Lucknow: { lat: 26.8467, lon: 80.9462, state: "Uttar Pradesh" },
}

async function getWeatherData(location: string) {
  const coords = marketCoordinates[location] || marketCoordinates["Delhi"]

  try {
    const response = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max&timezone=auto&forecast_days=14`,
    )

    if (!response.ok) {
      throw new Error("Weather API failed")
    }

    const data = await response.json()
    return {
      current: {
        temperature: data.current?.temperature_2m || 28,
        humidity: data.current?.relative_humidity_2m || 65,
        precipitation: data.current?.precipitation || 0,
        windSpeed: data.current?.wind_speed_10m || 10,
      },
      forecast: {
        maxTemps: data.daily?.temperature_2m_max || [],
        minTemps: data.daily?.temperature_2m_min || [],
        precipitation: data.daily?.precipitation_sum || [],
        precipitationProbability: data.daily?.precipitation_probability_max || [],
      },
      state: coords.state,
    }
  } catch (error) {
    // Fallback weather data
    return {
      current: {
        temperature: 28,
        humidity: 65,
        precipitation: 0,
        windSpeed: 10,
      },
      forecast: {
        maxTemps: [32, 33, 31, 30, 32, 33, 34, 32, 31, 30, 29, 30, 31, 32],
        minTemps: [22, 23, 21, 20, 22, 23, 24, 22, 21, 20, 19, 20, 21, 22],
        precipitation: [0, 0, 5, 10, 2, 0, 0, 8, 15, 5, 0, 0, 3, 0],
        precipitationProbability: [10, 15, 40, 60, 30, 10, 5, 50, 70, 40, 15, 10, 25, 10],
      },
      state: coords.state,
    }
  }
}

function getCurrentSeason(): string {
  const month = new Date().getMonth() + 1
  if (month >= 6 && month <= 9) return "Kharif (Monsoon)"
  if (month >= 10 && month <= 2) return "Rabi (Winter)"
  return "Zaid (Summer)"
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { location, soilType, farmSize, irrigationType } = body

    const weather = await getWeatherData(location)
    const season = getCurrentSeason()

    const avgTemp = weather.current.temperature
    const avgHumidity = weather.current.humidity
    const totalRainfall = weather.forecast.precipitation.reduce((a: number, b: number) => a + b, 0)
    const avgRainProbability = weather.forecast.precipitationProbability.reduce((a: number, b: number) => a + b, 0) / 14

    const prompt = `You are an expert agricultural advisor for Indian farmers. Based on the following conditions, recommend the best crops to plant RIGHT NOW.

CURRENT CONDITIONS:
- Location: ${location}, ${weather.state}, India
- Current Season: ${season}
- Current Temperature: ${avgTemp}°C
- Humidity: ${avgHumidity}%
- Expected Rainfall (next 14 days): ${totalRainfall.toFixed(1)}mm
- Rain Probability: ${avgRainProbability.toFixed(0)}%
- Soil Type: ${soilType || "Mixed/Loamy"}
- Farm Size: ${farmSize || "Small (1-2 acres)"}
- Irrigation: ${irrigationType || "Rain-fed"}

Provide your response in the following JSON format ONLY (no markdown, no code blocks):
{
  "topRecommendations": [
    {
      "cropName": "Crop Name",
      "cropEmoji": "relevant emoji",
      "suitabilityScore": 95,
      "expectedYield": "15-20 quintals/acre",
      "growingPeriod": "90-120 days",
      "waterRequirement": "Medium",
      "marketDemand": "High",
      "estimatedProfit": "₹30,000-45,000/acre",
      "reasons": ["reason 1", "reason 2", "reason 3"]
    }
  ],
  "avoidCrops": [
    {
      "cropName": "Crop to Avoid",
      "cropEmoji": "emoji",
      "reason": "Why to avoid this crop in current conditions"
    }
  ],
  "weatherAnalysis": {
    "summary": "Brief weather analysis for farming",
    "favorableFactors": ["factor 1", "factor 2"],
    "challenges": ["challenge 1", "challenge 2"],
    "recommendations": ["recommendation 1", "recommendation 2"]
  },
  "plantingTips": [
    "Tip 1 specific to current conditions",
    "Tip 2",
    "Tip 3"
  ],
  "bestPlantingWindow": "Specific dates or timeframe"
}

Recommend 4-5 best crops and 2-3 crops to avoid. Be specific to the region and current weather.`

    try {
      const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" })
      const result = await model.generateContent(prompt)
      const response = result.response
      const text = response.text()

      let cleanedText = text
        .replace(/```json\n?/g, "")
        .replace(/```\n?/g, "")
        .trim()

      const jsonMatch = cleanedText.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        cleanedText = jsonMatch[0]
      }

      const analysisData = JSON.parse(cleanedText)

      return NextResponse.json({
        success: true,
        data: {
          ...analysisData,
          weatherData: weather,
          season,
          location,
          generatedAt: new Date().toISOString(),
        },
      })
    } catch (aiError: any) {
      const isQuotaError = aiError?.message?.includes("quota") || aiError?.message?.includes("429")

      if (isQuotaError) {
        console.log("[v0] Gemini API quota exceeded, using fallback recommendations")
      } else {
        console.error("[v0] Gemini API error:", aiError)
      }

      // Fallback response based on season and weather
      const fallbackData = generateFallbackRecommendations(season, avgTemp, totalRainfall, location, weather.state)

      return NextResponse.json({
        success: true,
        data: {
          ...fallbackData,
          weatherData: weather,
          season,
          location,
          generatedAt: new Date().toISOString(),
          isFallback: true,
          fallbackReason: isQuotaError ? "quota" : "error",
        },
      })
    }
  } catch (error) {
    console.error("[v0] Crop planner error:", error)
    return NextResponse.json({ success: false, error: "Failed to generate crop recommendations" }, { status: 500 })
  }
}

function generateFallbackRecommendations(
  season: string,
  temp: number,
  rainfall: number,
  location: string,
  state: string,
) {
  const kharifCrops = [
    {
      cropName: "Rice (Paddy)",
      cropEmoji: "🌾",
      suitabilityScore: 92,
      expectedYield: "20-25 quintals/acre",
      growingPeriod: "120-150 days",
      waterRequirement: "High",
      marketDemand: "Very High",
      estimatedProfit: "₹35,000-50,000/acre",
      reasons: ["Monsoon season ideal for rice", "Good market demand", "Suitable temperature range"],
    },
    {
      cropName: "Cotton",
      cropEmoji: "🌸",
      suitabilityScore: 88,
      expectedYield: "8-12 quintals/acre",
      growingPeriod: "150-180 days",
      waterRequirement: "Medium",
      marketDemand: "High",
      estimatedProfit: "₹40,000-60,000/acre",
      reasons: ["Good monsoon support", "High market price", "Well-suited soil conditions"],
    },
    {
      cropName: "Soybean",
      cropEmoji: "🫘",
      suitabilityScore: 85,
      expectedYield: "10-15 quintals/acre",
      growingPeriod: "90-100 days",
      waterRequirement: "Medium",
      marketDemand: "High",
      estimatedProfit: "₹25,000-35,000/acre",
      reasons: ["Short duration crop", "Good protein content demand", "Nitrogen fixing benefits"],
    },
  ]

  const rabiCrops = [
    {
      cropName: "Wheat",
      cropEmoji: "🌾",
      suitabilityScore: 94,
      expectedYield: "18-22 quintals/acre",
      growingPeriod: "120-150 days",
      waterRequirement: "Medium",
      marketDemand: "Very High",
      estimatedProfit: "₹30,000-45,000/acre",
      reasons: ["Ideal winter temperatures", "Government MSP support", "High domestic demand"],
    },
    {
      cropName: "Mustard",
      cropEmoji: "🌼",
      suitabilityScore: 90,
      expectedYield: "8-12 quintals/acre",
      growingPeriod: "110-140 days",
      waterRequirement: "Low",
      marketDemand: "High",
      estimatedProfit: "₹35,000-50,000/acre",
      reasons: ["Low water requirement", "Good oil content", "Rising prices"],
    },
    {
      cropName: "Chickpea (Chana)",
      cropEmoji: "🫘",
      suitabilityScore: 87,
      expectedYield: "8-10 quintals/acre",
      growingPeriod: "90-120 days",
      waterRequirement: "Low",
      marketDemand: "High",
      estimatedProfit: "₹28,000-40,000/acre",
      reasons: ["Drought tolerant", "Fixes nitrogen", "Good protein demand"],
    },
  ]

  const zaidCrops = [
    {
      cropName: "Watermelon",
      cropEmoji: "🍉",
      suitabilityScore: 91,
      expectedYield: "200-300 quintals/acre",
      growingPeriod: "80-90 days",
      waterRequirement: "High",
      marketDemand: "Very High",
      estimatedProfit: "₹50,000-80,000/acre",
      reasons: ["High summer demand", "Quick returns", "Good market prices"],
    },
    {
      cropName: "Cucumber",
      cropEmoji: "🥒",
      suitabilityScore: 88,
      expectedYield: "80-100 quintals/acre",
      growingPeriod: "45-60 days",
      waterRequirement: "Medium",
      marketDemand: "High",
      estimatedProfit: "₹40,000-60,000/acre",
      reasons: ["Short duration", "Multiple harvests", "Consistent demand"],
    },
    {
      cropName: "Muskmelon",
      cropEmoji: "🍈",
      suitabilityScore: 85,
      expectedYield: "100-150 quintals/acre",
      growingPeriod: "70-90 days",
      waterRequirement: "Medium",
      marketDemand: "High",
      estimatedProfit: "₹45,000-70,000/acre",
      reasons: ["Summer fruit demand", "Good prices", "Export potential"],
    },
  ]

  let selectedCrops = kharifCrops
  if (season.includes("Rabi")) selectedCrops = rabiCrops
  else if (season.includes("Zaid")) selectedCrops = zaidCrops

  return {
    topRecommendations: selectedCrops,
    avoidCrops: [
      {
        cropName: season.includes("Kharif") ? "Wheat" : "Rice",
        cropEmoji: "🌾",
        reason: `Not suitable for ${season} season in current weather conditions`,
      },
      {
        cropName: "Sugarcane",
        cropEmoji: "🎋",
        reason: "Requires long-term commitment and high water availability",
      },
    ],
    weatherAnalysis: {
      summary: `Current weather in ${location} shows ${temp}°C with expected ${rainfall.toFixed(0)}mm rainfall in the next 14 days, which is ${rainfall > 50 ? "favorable" : "moderate"} for ${season} crops.`,
      favorableFactors: [
        `Temperature of ${temp}°C is suitable for seasonal crops`,
        `${state} has good agricultural infrastructure`,
      ],
      challenges: [
        rainfall < 30 ? "Low expected rainfall - consider irrigation" : "Monitor for waterlogging if heavy rains",
        "Watch for pest and disease outbreaks",
      ],
      recommendations: [
        "Prepare soil with organic matter",
        "Ensure proper drainage systems",
        "Plan for supplemental irrigation if needed",
      ],
    },
    plantingTips: [
      "Test soil pH and nutrient levels before planting",
      "Use certified seeds from authorized dealers",
      "Apply basal fertilizers as per soil test recommendations",
      "Maintain proper spacing for optimal growth",
    ],
    bestPlantingWindow: season.includes("Kharif")
      ? "June 15 - July 15 (after first monsoon showers)"
      : season.includes("Rabi")
        ? "October 15 - November 15 (after monsoon withdrawal)"
        : "February 15 - March 15 (before peak summer)",
  }
}
