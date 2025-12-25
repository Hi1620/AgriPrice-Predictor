# Mock Vegetable Price API Server

A FastAPI server that simulates live vegetable price data for testing the AgriPrice Predictor application.

## Features

- **Live Price Simulation**: Realistic price fluctuations for 10 different vegetables across 6 major Indian markets
- **Multiple Endpoints**: Health check, live prices, commodities list, specific price lookup, and ML predictions
- **CORS Enabled**: Ready for frontend integration
- **Request Logging**: All API calls logged to `mock_logs.json`
- **Realistic Data**: Base prices with market variations and daily fluctuations

## Quick Start

1. Install dependencies:
   \`\`\`bash
   pip install -r requirements.txt
   \`\`\`

2. Run the server:
   \`\`\`bash
   python mock_api_server.py
   \`\`\`

3. Access the API:
   - Server: http://localhost:8000
   - Interactive docs: http://localhost:8000/docs
   - Health check: http://localhost:8000/health

## API Endpoints

### GET /live-prices
Returns current prices for all commodities across all markets.

### GET /commodities
Lists supported commodities and markets.

### GET /price/{commodity}/{market}
Gets the latest price for a specific commodity in a market.

### POST /predict
Predicts future prices based on current live data.
\`\`\`json
{
  "commodity": "Tomato",
  "market": "Bangalore", 
  "horizon": 7
}
\`\`\`

### GET /health
Health check endpoint.

### GET /logs
Returns recent API request logs.

## Supported Data

**Commodities**: Tomato, Onion, Potato, Carrot, Cabbage, Cauliflower, Brinjal, Okra, Green Chili, Coriander

**Markets**: Bangalore, Delhi, Chennai, Mumbai, Kolkata, Hyderabad

## Price Simulation

- Base prices set for each commodity
- Market-specific variations (±20%)
- Daily fluctuations (±2 INR)
- Minimum price floor of 5 INR
- Realistic prediction trends with confidence scores
