const API_BASE_URL = "/api" // Use local Next.js API routes

export interface LivePrice {
  commodity: string
  market: string
  date: string
  current_price: number
  last_updated?: string
}

export interface CommoditiesResponse {
  commodities: string[]
  markets: string[]
}

export interface PredictionRequest {
  commodity: string
  market: string
  horizon: number
}

export interface PredictionResponse {
  commodity: string
  market: string
  live_price: number
  predictions: Array<{
    date: string
    predicted_price: number
    confidence?: number
  }>
}

class ApiClient {
  private baseUrl: string

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl
  }

  async healthCheck(): Promise<{ status: string; timestamp: string }> {
    const response = await fetch(`${this.baseUrl}/health`)
    if (!response.ok) {
      throw new Error("API health check failed")
    }
    return response.json()
  }

  async getLivePrices(): Promise<{ data: LivePrice[]; count: number }> {
    const response = await fetch(`${this.baseUrl}/live-prices`)
    if (!response.ok) {
      throw new Error("Failed to fetch live prices")
    }
    return response.json()
  }

  async getCommodities(): Promise<CommoditiesResponse> {
    const response = await fetch(`${this.baseUrl}/commodities`)
    if (!response.ok) {
      throw new Error("Failed to fetch commodities")
    }
    return response.json()
  }

  async getSpecificPrice(commodity: string, market: string): Promise<LivePrice> {
    const response = await fetch(`${this.baseUrl}/price/${commodity}/${market}`)
    if (!response.ok) {
      throw new Error(`Failed to fetch price for ${commodity} in ${market}`)
    }
    return response.json()
  }

  async predictPrices(request: PredictionRequest): Promise<PredictionResponse> {
    const response = await fetch(
      `${this.baseUrl}/prediction?commodity=${request.commodity}&market=${request.market}&horizon=${request.horizon}`,
    )

    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: "Unknown error" }))
      throw new Error(error.detail || "Prediction failed")
    }

    return response.json()
  }
}

export const apiClient = new ApiClient()

// Utility functions
export const formatPrice = (price: number): string => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
  }).format(price)
}

export const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString("en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

export const getCommodityIcon = (commodity: string): string => {
  const icons: Record<string, string> = {
    Tomato: "🍅",
    Onion: "🧅",
    Potato: "🥔",
    Carrot: "🥕",
    Cabbage: "🥬",
    Cauliflower: "🥦",
    Brinjal: "🍆",
    Okra: "🌶️",
    "Green Chili": "🌶️",
    Coriander: "🌿",
    Rice: "🌾",
    Wheat: "🌾",
    Corn: "🌽",
  }
  return icons[commodity] || "🌾"
}
