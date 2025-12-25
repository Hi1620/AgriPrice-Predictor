import json
import random
import logging
from datetime import datetime, timedelta
from typing import Dict, List, Optional
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import uvicorn

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="Mock Vegetable Price API", version="1.0.0")

# Enable CORS for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mock data storage
class PriceData:
    def __init__(self):
        # Base prices for different commodities (in INR per kg)
        self.base_prices = {
            "Tomato": 40.0,
            "Onion": 30.0,
            "Potato": 25.0,
            "Carrot": 35.0,
            "Cabbage": 20.0,
            "Cauliflower": 45.0,
            "Brinjal": 38.0,
            "Okra": 50.0,
            "Green Chili": 80.0,
            "Coriander": 120.0
        }
        
        self.markets = ["Bangalore", "Delhi", "Chennai", "Mumbai", "Kolkata", "Hyderabad"]
        self.current_prices = {}
        self.request_logs = []
        
        # Initialize current prices with slight variations
        self._initialize_prices()
    
    def _initialize_prices(self):
        """Initialize current prices with random variations from base prices"""
        for commodity in self.base_prices:
            for market in self.markets:
                base = self.base_prices[commodity]
                # Add market-specific variation (-20% to +20%)
                market_factor = random.uniform(0.8, 1.2)
                # Add daily variation (-5% to +5%)
                daily_factor = random.uniform(0.95, 1.05)
                
                price = round(base * market_factor * daily_factor, 2)
                self.current_prices[f"{commodity}_{market}"] = {
                    "commodity": commodity,
                    "market": market,
                    "date": datetime.now().strftime("%Y-%m-%d"),
                    "current_price": price,
                    "last_updated": datetime.now().isoformat()
                }
    
    def update_price(self, commodity: str, market: str) -> Dict:
        """Update price with realistic fluctuation"""
        key = f"{commodity}_{market}"
        if key not in self.current_prices:
            return None
        
        current = self.current_prices[key]["current_price"]
        # Daily change between -2 and +2 INR
        change = random.uniform(-2.0, 2.0)
        new_price = max(5.0, round(current + change, 2))  # Minimum price of 5 INR
        
        self.current_prices[key].update({
            "current_price": new_price,
            "date": datetime.now().strftime("%Y-%m-%d"),
            "last_updated": datetime.now().isoformat()
        })
        
        return self.current_prices[key]
    
    def get_all_prices(self) -> List[Dict]:
        """Get all current prices with slight updates"""
        prices = []
        for key in self.current_prices:
            commodity, market = key.split("_")
            updated_price = self.update_price(commodity, market)
            if updated_price:
                prices.append(updated_price)
        return prices
    
    def get_price(self, commodity: str, market: str) -> Optional[Dict]:
        """Get specific commodity price"""
        return self.update_price(commodity, market)
    
    def log_request(self, endpoint: str, params: Dict = None):
        """Log API requests"""
        log_entry = {
            "timestamp": datetime.now().isoformat(),
            "endpoint": endpoint,
            "params": params or {}
        }
        self.request_logs.append(log_entry)
        
        # Keep only last 100 logs
        if len(self.request_logs) > 100:
            self.request_logs = self.request_logs[-100:]
        
        # Save to file
        try:
            with open("mock_logs.json", "w") as f:
                json.dump(self.request_logs, f, indent=2)
        except Exception as e:
            logger.error(f"Failed to save logs: {e}")

# Initialize price data
price_data = PriceData()

# Pydantic models
class PredictionRequest(BaseModel):
    commodity: str
    market: str
    horizon: int = 7

class PredictionResponse(BaseModel):
    commodity: str
    market: str
    live_price: float
    predictions: List[Dict]

# API Endpoints
@app.get("/health")
async def health_check():
    """Health check endpoint"""
    price_data.log_request("/health")
    return {"status": "ok", "timestamp": datetime.now().isoformat()}

@app.get("/live-prices")
async def get_live_prices():
    """Get all current live prices"""
    price_data.log_request("/live-prices")
    prices = price_data.get_all_prices()
    return {"data": prices, "count": len(prices)}

@app.get("/commodities")
async def get_commodities():
    """Get supported commodities and markets"""
    price_data.log_request("/commodities")
    return {
        "commodities": list(price_data.base_prices.keys()),
        "markets": price_data.markets
    }

@app.get("/price/{commodity}/{market}")
async def get_specific_price(commodity: str, market: str):
    """Get latest price for specific commodity and market"""
    price_data.log_request(f"/price/{commodity}/{market}", {"commodity": commodity, "market": market})
    
    if commodity not in price_data.base_prices:
        raise HTTPException(status_code=404, detail=f"Commodity '{commodity}' not found")
    
    if market not in price_data.markets:
        raise HTTPException(status_code=404, detail=f"Market '{market}' not found")
    
    price = price_data.get_price(commodity, market)
    if not price:
        raise HTTPException(status_code=404, detail="Price data not available")
    
    return price

@app.post("/predict")
async def predict_prices(request: PredictionRequest):
    """Predict future prices based on current live data"""
    price_data.log_request("/predict", request.dict())
    
    # Validate inputs
    if request.commodity not in price_data.base_prices:
        raise HTTPException(status_code=404, detail=f"Commodity '{request.commodity}' not supported")
    
    if request.market not in price_data.markets:
        raise HTTPException(status_code=404, detail=f"Market '{request.market}' not supported")
    
    if request.horizon < 1 or request.horizon > 30:
        raise HTTPException(status_code=400, detail="Horizon must be between 1 and 30 days")
    
    # Get current live price
    current_price_data = price_data.get_price(request.commodity, request.market)
    if not current_price_data:
        raise HTTPException(status_code=500, detail="Failed to fetch current price")
    
    live_price = current_price_data["current_price"]
    
    # Generate mock predictions with realistic trends
    predictions = []
    current_pred_price = live_price
    
    for i in range(1, request.horizon + 1):
        # Add some trend and randomness
        trend = random.uniform(-0.5, 0.5)  # Small daily trend
        noise = random.uniform(-1.0, 1.0)  # Random noise
        
        current_pred_price += trend + noise
        current_pred_price = max(5.0, current_pred_price)  # Minimum price
        
        pred_date = (datetime.now() + timedelta(days=i)).strftime("%Y-%m-%d")
        predictions.append({
            "date": pred_date,
            "predicted_price": round(current_pred_price, 2),
            "confidence": round(random.uniform(0.75, 0.95), 2)  # Mock confidence
        })
    
    return PredictionResponse(
        commodity=request.commodity,
        market=request.market,
        live_price=live_price,
        predictions=predictions
    )

@app.get("/logs")
async def get_logs():
    """Get API request logs"""
    return {"logs": price_data.request_logs[-20:]}  # Return last 20 logs

if __name__ == "__main__":
    print("🚀 Starting Mock Vegetable Price API Server...")
    print("📊 Available endpoints:")
    print("  - GET /health")
    print("  - GET /live-prices")
    print("  - GET /commodities") 
    print("  - GET /price/{commodity}/{market}")
    print("  - POST /predict")
    print("  - GET /logs")
    print("\n🌐 Server will be available at: http://localhost:8000")
    print("📖 API docs at: http://localhost:8000/docs")
    
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)
