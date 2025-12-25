import { type NextRequest, NextResponse } from "next/server"

// Mock weather data for demonstration
const mockWeatherData = {
  Bangalore: {
    current: {
      temperature: 24,
      humidity: 65,
      windSpeed: 12,
      condition: "Partly Cloudy",
      icon: "⛅",
      pressure: 1013,
      visibility: 10,
      uvIndex: 6,
    },
    forecast: [
      { day: "Today", high: 26, low: 18, condition: "Partly Cloudy", icon: "⛅", precipitation: 10 },
      { day: "Tomorrow", high: 28, low: 20, condition: "Sunny", icon: "☀️", precipitation: 0 },
      { day: "Day 3", high: 25, low: 19, condition: "Light Rain", icon: "🌦️", precipitation: 60 },
      { day: "Day 4", high: 27, low: 21, condition: "Cloudy", icon: "☁️", precipitation: 20 },
      { day: "Day 5", high: 29, low: 22, condition: "Sunny", icon: "☀️", precipitation: 5 },
    ],
    agricultural: {
      soilMoisture: "Moderate",
      cropStress: "Low",
      irrigationNeeded: false,
      pestRisk: "Medium",
      harvestConditions: "Good",
    },
  },
  Delhi: {
    current: {
      temperature: 32,
      humidity: 45,
      windSpeed: 8,
      condition: "Hot",
      icon: "🌡️",
      pressure: 1008,
      visibility: 8,
      uvIndex: 9,
    },
    forecast: [
      { day: "Today", high: 35, low: 25, condition: "Hot", icon: "🌡️", precipitation: 0 },
      { day: "Tomorrow", high: 37, low: 27, condition: "Very Hot", icon: "🔥", precipitation: 0 },
      { day: "Day 3", high: 34, low: 26, condition: "Partly Cloudy", icon: "⛅", precipitation: 15 },
      { day: "Day 4", high: 31, low: 24, condition: "Thunderstorm", icon: "⛈️", precipitation: 80 },
      { day: "Day 5", high: 29, low: 22, condition: "Cloudy", icon: "☁️", precipitation: 30 },
    ],
    agricultural: {
      soilMoisture: "Low",
      cropStress: "High",
      irrigationNeeded: true,
      pestRisk: "Low",
      harvestConditions: "Poor",
    },
  },
  Chennai: {
    current: {
      temperature: 30,
      humidity: 78,
      windSpeed: 15,
      condition: "Humid",
      icon: "🌊",
      pressure: 1010,
      visibility: 12,
      uvIndex: 8,
    },
    forecast: [
      { day: "Today", high: 32, low: 26, condition: "Humid", icon: "🌊", precipitation: 20 },
      { day: "Tomorrow", high: 31, low: 25, condition: "Light Rain", icon: "🌦️", precipitation: 40 },
      { day: "Day 3", high: 29, low: 24, condition: "Heavy Rain", icon: "🌧️", precipitation: 90 },
      { day: "Day 4", high: 28, low: 23, condition: "Overcast", icon: "☁️", precipitation: 60 },
      { day: "Day 5", high: 30, low: 25, condition: "Partly Cloudy", icon: "⛅", precipitation: 25 },
    ],
    agricultural: {
      soilMoisture: "High",
      cropStress: "Medium",
      irrigationNeeded: false,
      pestRisk: "High",
      harvestConditions: "Fair",
    },
  },
  Mumbai: {
    current: {
      temperature: 28,
      humidity: 82,
      windSpeed: 18,
      condition: "Monsoon",
      icon: "🌧️",
      pressure: 1005,
      visibility: 6,
      uvIndex: 4,
    },
    forecast: [
      { day: "Today", high: 29, low: 24, condition: "Heavy Rain", icon: "🌧️", precipitation: 85 },
      { day: "Tomorrow", high: 27, low: 23, condition: "Monsoon", icon: "🌧️", precipitation: 95 },
      { day: "Day 3", high: 26, low: 22, condition: "Light Rain", icon: "🌦️", precipitation: 70 },
      { day: "Day 4", high: 28, low: 24, condition: "Overcast", icon: "☁️", precipitation: 50 },
      { day: "Day 5", high: 30, low: 25, condition: "Partly Cloudy", icon: "⛅", precipitation: 30 },
    ],
    agricultural: {
      soilMoisture: "Very High",
      cropStress: "Medium",
      irrigationNeeded: false,
      pestRisk: "Very High",
      harvestConditions: "Poor",
    },
  },
  Kolkata: {
    current: {
      temperature: 26,
      humidity: 70,
      windSpeed: 10,
      condition: "Pleasant",
      icon: "🌤️",
      pressure: 1012,
      visibility: 15,
      uvIndex: 5,
    },
    forecast: [
      { day: "Today", high: 28, low: 22, condition: "Pleasant", icon: "🌤️", precipitation: 10 },
      { day: "Tomorrow", high: 30, low: 24, condition: "Sunny", icon: "☀️", precipitation: 5 },
      { day: "Day 3", high: 27, low: 21, condition: "Light Rain", icon: "🌦️", precipitation: 45 },
      { day: "Day 4", high: 25, low: 20, condition: "Cloudy", icon: "☁️", precipitation: 35 },
      { day: "Day 5", high: 29, low: 23, condition: "Partly Cloudy", icon: "⛅", precipitation: 15 },
    ],
    agricultural: {
      soilMoisture: "Moderate",
      cropStress: "Low",
      irrigationNeeded: false,
      pestRisk: "Medium",
      harvestConditions: "Good",
    },
  },
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const location = searchParams.get("location")

  if (!location) {
    return NextResponse.json({ error: "Location parameter is required" }, { status: 400 })
  }

  const weatherData = mockWeatherData[location as keyof typeof mockWeatherData]

  if (!weatherData) {
    return NextResponse.json({ error: "Weather data not available for this location" }, { status: 404 })
  }

  return NextResponse.json(weatherData)
}
