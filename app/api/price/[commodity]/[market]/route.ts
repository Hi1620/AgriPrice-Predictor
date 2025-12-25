import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest, { params }: { params: { commodity: string; market: string } }) {
  const { commodity, market } = params

  if (!commodity || !market) {
    return NextResponse.json({ error: "Commodity and market parameters are required" }, { status: 400 })
  }

  const basePrice =
    {
      Tomato: 45,
      Onion: 28,
      Potato: 22,
      Carrot: 35,
      Cabbage: 18,
      Cauliflower: 25,
      Brinjal: 32,
      Okra: 28,
      "Green Chili": 55,
      Coriander: 40,
    }[commodity] || 30

  const marketMultiplier =
    {
      Bangalore: 1.0,
      Delhi: 1.15,
      Chennai: 0.95,
      Mumbai: 1.08,
      Kolkata: 0.92,
      Hyderabad: 0.98,
      Pune: 1.05,
      Ahmedabad: 1.02,
      Jaipur: 0.96,
      Lucknow: 0.89,
    }[market] || 1.0

  const variation = (Math.random() - 0.5) * 0.2
  const price = Math.round(basePrice * marketMultiplier * (1 + variation))

  return NextResponse.json({
    commodity,
    market,
    date: new Date().toISOString().split("T")[0],
    current_price: price,
    last_updated: new Date().toISOString(),
  })
}
