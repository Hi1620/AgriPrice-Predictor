import { type NextRequest, NextResponse } from "next/server"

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

function getWeatherCondition(code: number): { condition: string; icon: string } {
  if (code === 0) return { condition: "Clear Sky", icon: "sun" }
  if (code <= 3) return { condition: "Partly Cloudy", icon: "cloud-sun" }
  if (code <= 48) return { condition: "Foggy", icon: "cloud-fog" }
  if (code <= 57) return { condition: "Drizzle", icon: "cloud-drizzle" }
  if (code <= 67) return { condition: "Rain", icon: "cloud-rain" }
  if (code <= 77) return { condition: "Snow", icon: "snowflake" }
  if (code <= 82) return { condition: "Rain Showers", icon: "cloud-rain" }
  if (code <= 86) return { condition: "Snow Showers", icon: "snowflake" }
  if (code >= 95) return { condition: "Thunderstorm", icon: "cloud-lightning" }
  return { condition: "Unknown", icon: "cloud" }
}

function getCurrentSeason(): string {
  const month = new Date().getMonth() + 1
  if (month >= 6 && month <= 9) return "Kharif (Monsoon)"
  if (month >= 10 || month <= 2) return "Rabi (Winter)"
  return "Zaid (Summer)"
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const location = searchParams.get("location") || "Delhi"

  const coords = marketCoordinates[location] || marketCoordinates["Delhi"]

  try {
    const response = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,weather_code,apparent_temperature,surface_pressure,uv_index&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,sunrise,sunset&timezone=auto&forecast_days=7`,
      { next: { revalidate: 300 } }, // Cache for 5 minutes
    )

    if (!response.ok) {
      throw new Error("Weather API failed")
    }

    const data = await response.json()
    const weatherInfo = getWeatherCondition(data.current?.weather_code || 0)

    return NextResponse.json({
      success: true,
      data: {
        location,
        state: coords.state,
        current: {
          temperature: Math.round(data.current?.temperature_2m || 28),
          feelsLike: Math.round(data.current?.apparent_temperature || 30),
          humidity: data.current?.relative_humidity_2m || 65,
          precipitation: data.current?.precipitation || 0,
          windSpeed: Math.round(data.current?.wind_speed_10m || 10),
          pressure: Math.round(data.current?.surface_pressure || 1013),
          uvIndex: data.current?.uv_index || 5,
          condition: weatherInfo.condition,
          icon: weatherInfo.icon,
        },
        forecast: data.daily
          ? data.daily.time.slice(0, 7).map((date: string, i: number) => ({
              date,
              maxTemp: Math.round(data.daily.temperature_2m_max[i]),
              minTemp: Math.round(data.daily.temperature_2m_min[i]),
              precipitation: data.daily.precipitation_sum[i],
              precipProbability: data.daily.precipitation_probability_max[i],
              sunrise: data.daily.sunrise[i],
              sunset: data.daily.sunset[i],
            }))
          : [],
        season: getCurrentSeason(),
        lastUpdated: new Date().toISOString(),
      },
    })
  } catch (error) {
    console.error("[v0] Live weather error:", error)

    // Return fallback data
    return NextResponse.json({
      success: true,
      data: {
        location,
        state: coords.state,
        current: {
          temperature: 28,
          feelsLike: 30,
          humidity: 65,
          precipitation: 0,
          windSpeed: 10,
          pressure: 1013,
          uvIndex: 5,
          condition: "Partly Cloudy",
          icon: "cloud-sun",
        },
        forecast: [],
        season: getCurrentSeason(),
        lastUpdated: new Date().toISOString(),
        isFallback: true,
      },
    })
  }
}
