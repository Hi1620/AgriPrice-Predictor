import { type NextRequest, NextResponse } from "next/server"

// Mock market comparison data
const mockMarketData = {
  Tomato: {
    Bangalore: { price: 45, trend: "up", change: 5.2 },
    Delhi: { price: 52, trend: "up", change: 8.1 },
    Chennai: { price: 38, trend: "down", change: -3.4 },
    Mumbai: { price: 48, trend: "stable", change: 1.2 },
    Kolkata: { price: 41, trend: "down", change: -2.1 },
  },
  Onion: {
    Bangalore: { price: 28, trend: "stable", change: 0.8 },
    Delhi: { price: 35, trend: "up", change: 12.5 },
    Chennai: { price: 32, trend: "up", change: 6.3 },
    Mumbai: { price: 30, trend: "down", change: -4.2 },
    Kolkata: { price: 26, trend: "stable", change: -1.1 },
  },
  Potato: {
    Bangalore: { price: 22, trend: "up", change: 3.7 },
    Delhi: { price: 25, trend: "up", change: 7.2 },
    Chennai: { price: 28, trend: "stable", change: 1.5 },
    Mumbai: { price: 24, trend: "down", change: -2.8 },
    Kolkata: { price: 20, trend: "up", change: 4.1 },
  },
  Carrot: {
    Bangalore: { price: 35, trend: "stable", change: 2.1 },
    Delhi: { price: 42, trend: "up", change: 9.3 },
    Chennai: { price: 38, trend: "down", change: -1.7 },
    Mumbai: { price: 40, trend: "up", change: 5.8 },
    Kolkata: { price: 33, trend: "stable", change: 0.9 },
  },
  Cabbage: {
    Bangalore: { price: 18, trend: "down", change: -3.2 },
    Delhi: { price: 22, trend: "stable", change: 1.4 },
    Chennai: { price: 20, trend: "up", change: 4.6 },
    Mumbai: { price: 19, trend: "down", change: -2.1 },
    Kolkata: { price: 16, trend: "up", change: 6.8 },
  },
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const commodity = searchParams.get("commodity")

  if (!commodity) {
    return NextResponse.json({ error: "Commodity parameter is required" }, { status: 400 })
  }

  const marketData = mockMarketData[commodity as keyof typeof mockMarketData]

  if (!marketData) {
    return NextResponse.json({ error: "Market data not available for this commodity" }, { status: 404 })
  }

  return NextResponse.json(marketData)
}
