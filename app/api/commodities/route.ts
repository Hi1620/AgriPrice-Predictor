import { NextResponse } from "next/server"

const mockCommoditiesData = {
  commodities: [
    "Tomato",
    "Onion",
    "Potato",
    "Carrot",
    "Cabbage",
    "Cauliflower",
    "Brinjal",
    "Okra",
    "Green Chili",
    "Coriander",
  ],
  markets: [
    "Bangalore",
    "Delhi",
    "Chennai",
    "Mumbai",
    "Kolkata",
    "Hyderabad",
    "Pune",
    "Ahmedabad",
    "Jaipur",
    "Lucknow",
  ],
}

export async function GET() {
  return NextResponse.json(mockCommoditiesData)
}
