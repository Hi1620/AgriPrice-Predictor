import { NextResponse } from "next/server"

const generateMockLivePrices = () => {
  const commodities = ["Tomato", "Onion", "Potato", "Carrot", "Cabbage"]
  const markets = ["Bangalore", "Delhi", "Chennai", "Mumbai", "Kolkata"]
  const data = []

  for (const commodity of commodities) {
    for (const market of markets) {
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

      const variation = (Math.random() - 0.5) * 0.2
      const price = Math.round(basePrice * marketMultiplier * (1 + variation))

      data.push({
        commodity,
        market,
        date: new Date().toISOString().split("T")[0],
        current_price: price,
        last_updated: new Date().toISOString(),
      })
    }
  }

  return data
}

export async function GET() {
  const data = generateMockLivePrices()

  return NextResponse.json({
    data,
    count: data.length,
  })
}
