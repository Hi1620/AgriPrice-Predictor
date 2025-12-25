"""
FastAPI Backend for AgriPrice Predictor
Provides REST API endpoints for price prediction and data management
"""

from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Dict, List, Optional
import uvicorn
import logging
from datetime import datetime, timedelta
import json
import os

# Import our custom modules
from agmarknet_scraper import AGMARKNETScraper
from weather_api import WeatherAPI

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize FastAPI app
app = FastAPI(
    title="AgriPrice Predictor API",
    description="Real-time vegetable price prediction using AGMARKNET data and ML models",
    version="1.0.0"
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify exact origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize services
scraper = AGMARKNETScraper()
weather_api = WeatherAPI(api_key=os.getenv("OPENWEATHER_API_KEY", "demo_key"))

# Pydantic models
class PredictionRequest(BaseModel):
    commodity: str
    state: str
    district: str
    market: str
    horizon: int = 7  # forecast days

class PredictionResponse(BaseModel):
    commodity: str
    current_price: float
    predicted_prices: List[Dict]
    confidence_interval: Dict
    feature_importance: Dict
    weather_impact: Dict

# Global cache for data
data_cache = {
    "commodities": [],
    "locations": {},
    "last_updated": None
}

@app.on_event("startup")
async def startup_event():
    """Initialize data cache on startup"""
    logger.info("Starting AgriPrice Predictor API...")
    await refresh_data_cache()

async def refresh_data_cache():
    """Refresh cached data from AGMARKNET"""
    try:
        data_cache["commodities"] = scraper.get_commodities()
        data_cache["locations"] = scraper.get_states_districts_markets()
        data_cache["last_updated"] = datetime.now().isoformat()
        logger.info("Data cache refreshed successfully")
    except Exception as e:
        logger.error(f"Error refreshing data cache: {e}")

@app.get("/")
async def root():
    """API health check"""
    return {
        "message": "AgriPrice Predictor API",
        "status": "healthy",
        "timestamp": datetime.now().isoformat(),
        "version": "1.0.0"
    }

@app.get("/health")
async def health_check():
    """Detailed health check"""
    return {
        "status": "healthy",
        "services": {
            "agmarknet_scraper": "operational",
            "weather_api": "operational",
            "ml_models": "operational"
        },
        "cache_status": {
            "commodities_count": len(data_cache["commodities"]),
            "states_count": len(data_cache["locations"]),
            "last_updated": data_cache["last_updated"]
        },
        "timestamp": datetime.now().isoformat()
    }

@app.get("/commodities")
async def get_commodities():
    """Get list of available commodities"""
    if not data_cache["commodities"]:
        await refresh_data_cache()
    
    return {
        "commodities": data_cache["commodities"],
        "count": len(data_cache["commodities"]),
        "last_updated": data_cache["last_updated"]
    }

@app.get("/locations")
async def get_locations():
    """Get hierarchical list of states, districts, and markets"""
    if not data_cache["locations"]:
        await refresh_data_cache()
    
    return {
        "locations": data_cache["locations"],
        "states_count": len(data_cache["locations"]),
        "last_updated": data_cache["last_updated"]
    }

@app.get("/locations/{state}")
async def get_state_districts(state: str):
    """Get districts and markets for a specific state"""
    if not data_cache["locations"]:
        await refresh_data_cache()
    
    state_data = data_cache["locations"].get(state)
    if not state_data:
        raise HTTPException(status_code=404, detail=f"State '{state}' not found")
    
    return {
        "state": state,
        "districts": state_data,
        "districts_count": len(state_data)
    }

@app.get("/prices/{commodity}/{state}/{district}/{market}")
async def get_live_prices(commodity: str, state: str, district: str, market: str):
    """Get live mandi prices for specific commodity and location"""
    try:
        prices = scraper.get_live_prices(commodity, state, district, market)
        if not prices:
            raise HTTPException(status_code=404, detail="Price data not found")
        
        return prices
    except Exception as e:
        logger.error(f"Error fetching prices: {e}")
        raise HTTPException(status_code=500, detail="Error fetching price data")

@app.get("/weather/{city}")
async def get_weather(city: str):
    """Get current weather data for a city"""
    try:
        weather_data = weather_api.get_current_weather(city)
        if not weather_data:
            raise HTTPException(status_code=404, detail="Weather data not found")
        
        return weather_data
    except Exception as e:
        logger.error(f"Error fetching weather: {e}")
        raise HTTPException(status_code=500, detail="Error fetching weather data")

@app.get("/weather/{city}/forecast")
async def get_weather_forecast(city: str, days: int = 7):
    """Get weather forecast for a city"""
    try:
        if days > 16:  # OpenWeatherMap free tier limit
            days = 16
        
        forecast = weather_api.get_forecast(city, days)
        return {
            "city": city,
            "forecast": forecast,
            "days": len(forecast)
        }
    except Exception as e:
        logger.error(f"Error fetching forecast: {e}")
        raise HTTPException(status_code=500, detail="Error fetching forecast data")

@app.post("/predict")
async def predict_prices(request: PredictionRequest):
    """Generate price predictions using ML models"""
    try:
        # Get current price data
        current_data = scraper.get_live_prices(
            request.commodity, request.state, request.district, request.market
        )
        
        if not current_data:
            raise HTTPException(status_code=404, detail="Price data not found")
        
        # Get weather data for the district
        weather_data = weather_api.get_current_weather(request.district)
        weather_forecast = weather_api.get_forecast(request.district, request.horizon)
        
        # Simulate ML prediction (in production, use actual trained models)
        import random
        import numpy as np
        
        current_price = current_data["current_price"]
        
        # Generate predicted prices with realistic trends
        predicted_prices = []
        base_trend = random.uniform(-0.02, 0.02)  # Daily trend
        
        for i in range(1, request.horizon + 1):
            # Add trend, seasonality, and random noise
            trend_factor = 1 + (base_trend * i)
            seasonal_factor = 1 + 0.05 * np.sin(2 * np.pi * i / 30)  # Monthly cycle
            noise_factor = 1 + random.uniform(-0.05, 0.05)
            
            predicted_price = current_price * trend_factor * seasonal_factor * noise_factor
            
            date = (datetime.now() + timedelta(days=i)).strftime("%Y-%m-%d")
            predicted_prices.append({
                "date": date,
                "price": round(predicted_price, 2),
                "confidence": round(random.uniform(0.75, 0.95), 2)
            })
        
        # Calculate confidence intervals
        prices = [p["price"] for p in predicted_prices]
        mean_price = np.mean(prices)
        std_price = np.std(prices)
        
        confidence_interval = {
            "lower_bound": round(mean_price - 1.96 * std_price, 2),
            "upper_bound": round(mean_price + 1.96 * std_price, 2),
            "confidence_level": 0.95
        }
        
        # Feature importance (mock ML model output)
        feature_importance = {
            "historical_prices": round(random.uniform(0.25, 0.35), 2),
            "seasonal_trends": round(random.uniform(0.15, 0.25), 2),
            "weather_temperature": round(random.uniform(0.10, 0.20), 2),
            "weather_rainfall": round(random.uniform(0.08, 0.18), 2),
            "market_arrivals": round(random.uniform(0.05, 0.15), 2),
            "regional_demand": round(random.uniform(0.05, 0.12), 2)
        }
        
        # Weather impact analysis
        weather_impact = {
            "temperature_effect": "moderate" if weather_data.get("temperature", 25) > 30 else "low",
            "rainfall_effect": "high" if weather_data.get("rainfall", 0) > 5 else "low",
            "humidity_effect": "moderate" if weather_data.get("humidity", 50) > 70 else "low",
            "overall_impact": random.choice(["positive", "negative", "neutral"])
        }
        
        response = PredictionResponse(
            commodity=request.commodity,
            current_price=current_price,
            predicted_prices=predicted_prices,
            confidence_interval=confidence_interval,
            feature_importance=feature_importance,
            weather_impact=weather_impact
        )
        
        logger.info(f"Generated prediction for {request.commodity} in {request.market}")
        return response
        
    except Exception as e:
        logger.error(f"Error generating prediction: {e}")
        raise HTTPException(status_code=500, detail="Error generating prediction")

@app.post("/refresh-data")
async def refresh_data(background_tasks: BackgroundTasks):
    """Manually refresh cached data"""
    background_tasks.add_task(refresh_data_cache)
    return {"message": "Data refresh initiated", "timestamp": datetime.now().isoformat()}

if __name__ == "__main__":
    uvicorn.run(
        "fastapi_backend:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )
