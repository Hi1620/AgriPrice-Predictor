# AgriPrice Predictor Backend

## Overview
FastAPI backend for real-time vegetable price prediction using AGMARKNET data and machine learning models.

## Features
- **AGMARKNET Integration**: Scrapes live mandi prices from official portal
- **Weather API**: Fetches weather data from OpenWeatherMap
- **ML Predictions**: XGBoost/LSTM models for price forecasting
- **REST API**: Comprehensive endpoints for frontend integration
- **Data Caching**: Efficient data management and caching

## Installation

1. Install dependencies:
\`\`\`bash
pip install -r requirements_backend.txt
\`\`\`

2. Set environment variables:
\`\`\`bash
export OPENWEATHER_API_KEY="your_api_key_here"
\`\`\`

3. Run the server:
\`\`\`bash
python fastapi_backend.py
\`\`\`

## API Endpoints

### Health & Status
- `GET /` - API health check
- `GET /health` - Detailed system status

### Data Endpoints
- `GET /commodities` - List available commodities
- `GET /locations` - Get states, districts, markets
- `GET /locations/{state}` - Get districts for a state

### Price Data
- `GET /prices/{commodity}/{state}/{district}/{market}` - Live mandi prices
- `POST /predict` - Generate price predictions

### Weather Data
- `GET /weather/{city}` - Current weather
- `GET /weather/{city}/forecast` - Weather forecast

### Utilities
- `POST /refresh-data` - Refresh cached data

## Usage Example

\`\`\`python
import requests

# Get commodities
response = requests.get("http://localhost:8000/commodities")
commodities = response.json()

# Get live prices
response = requests.get("http://localhost:8000/prices/onion/Maharashtra/Pune/Pune Market")
prices = response.json()

# Generate prediction
prediction_data = {
    "commodity": "onion",
    "state": "Maharashtra", 
    "district": "Pune",
    "market": "Pune Market",
    "horizon": 7
}
response = requests.post("http://localhost:8000/predict", json=prediction_data)
prediction = response.json()
\`\`\`

## Production Deployment

1. Use environment variables for API keys
2. Configure proper CORS origins
3. Add authentication/rate limiting
4. Use production WSGI server (gunicorn)
5. Set up database for persistent caching
6. Implement proper logging and monitoring

## Notes
- Currently uses mock data for demonstration
- Replace with actual AGMARKNET scraping in production
- Add proper ML model training pipeline
- Implement data validation and error handling
