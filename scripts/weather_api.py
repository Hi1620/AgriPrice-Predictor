"""
OpenWeatherMap API integration for fetching weather data
"""

import requests
import json
from datetime import datetime, timedelta
from typing import Dict, List, Optional
import logging

logger = logging.getLogger(__name__)

class WeatherAPI:
    def __init__(self, api_key: str = "demo_key"):
        self.api_key = api_key
        self.base_url = "http://api.openweathermap.org/data/2.5"
        
        # City coordinates for major agricultural markets
        self.city_coords = {
            "Mumbai": {"lat": 19.0760, "lon": 72.8777},
            "Pune": {"lat": 18.5204, "lon": 73.8567},
            "Chennai": {"lat": 13.0827, "lon": 80.2707},
            "Bangalore": {"lat": 12.9716, "lon": 77.5946},
            "Kolkata": {"lat": 22.5726, "lon": 88.3639},
            "Ahmedabad": {"lat": 23.0225, "lon": 72.5714},
            "Lucknow": {"lat": 26.8467, "lon": 80.9462}
        }
    
    def get_current_weather(self, city: str) -> Dict:
        """Fetch current weather data for a city"""
        try:
            if self.api_key == "demo_key":
                # Return mock data for demonstration
                import random
                
                mock_weather = {
                    "city": city,
                    "temperature": round(random.uniform(20, 35), 1),
                    "humidity": random.randint(40, 80),
                    "rainfall": round(random.uniform(0, 10), 1),
                    "wind_speed": round(random.uniform(5, 20), 1),
                    "pressure": random.randint(1000, 1020),
                    "description": random.choice(["Clear sky", "Few clouds", "Scattered clouds", "Light rain"]),
                    "timestamp": datetime.now().isoformat()
                }
                
                logger.info(f"Generated mock weather data for {city}")
                return mock_weather
            
            # Real API call (when API key is provided)
            coords = self.city_coords.get(city)
            if not coords:
                logger.error(f"Coordinates not found for city: {city}")
                return {}
            
            url = f"{self.base_url}/weather"
            params = {
                "lat": coords["lat"],
                "lon": coords["lon"],
                "appid": self.api_key,
                "units": "metric"
            }
            
            response = requests.get(url, params=params, timeout=10)
            response.raise_for_status()
            
            data = response.json()
            
            weather_data = {
                "city": city,
                "temperature": data["main"]["temp"],
                "humidity": data["main"]["humidity"],
                "rainfall": data.get("rain", {}).get("1h", 0),
                "wind_speed": data["wind"]["speed"],
                "pressure": data["main"]["pressure"],
                "description": data["weather"][0]["description"],
                "timestamp": datetime.now().isoformat()
            }
            
            logger.info(f"Fetched weather data for {city}")
            return weather_data
            
        except Exception as e:
            logger.error(f"Error fetching weather data for {city}: {e}")
            return {}
    
    def get_forecast(self, city: str, days: int = 7) -> List[Dict]:
        """Fetch weather forecast for specified days"""
        try:
            if self.api_key == "demo_key":
                # Return mock forecast data
                import random
                
                forecast = []
                for i in range(days):
                    date = (datetime.now() + timedelta(days=i)).strftime("%Y-%m-%d")
                    forecast.append({
                        "date": date,
                        "temperature": round(random.uniform(20, 35), 1),
                        "humidity": random.randint(40, 80),
                        "rainfall": round(random.uniform(0, 15), 1),
                        "description": random.choice(["Clear", "Cloudy", "Rainy", "Partly cloudy"])
                    })
                
                logger.info(f"Generated mock forecast for {city} ({days} days)")
                return forecast
            
            # Real API call would go here
            coords = self.city_coords.get(city)
            if not coords:
                return []
            
            url = f"{self.base_url}/forecast"
            params = {
                "lat": coords["lat"],
                "lon": coords["lon"],
                "appid": self.api_key,
                "units": "metric"
            }
            
            response = requests.get(url, params=params, timeout=10)
            response.raise_for_status()
            
            data = response.json()
            
            # Process forecast data (simplified)
            forecast = []
            for item in data["list"][:days]:
                forecast.append({
                    "date": datetime.fromtimestamp(item["dt"]).strftime("%Y-%m-%d"),
                    "temperature": item["main"]["temp"],
                    "humidity": item["main"]["humidity"],
                    "rainfall": item.get("rain", {}).get("3h", 0),
                    "description": item["weather"][0]["description"]
                })
            
            return forecast
            
        except Exception as e:
            logger.error(f"Error fetching forecast for {city}: {e}")
            return []

# Test the weather API
if __name__ == "__main__":
    weather = WeatherAPI()
    
    print("Testing Weather API...")
    
    # Test current weather
    current = weather.get_current_weather("Mumbai")
    print(f"Mumbai weather: {current.get('temperature', 'N/A')}°C, {current.get('humidity', 'N/A')}% humidity")
    
    # Test forecast
    forecast = weather.get_forecast("Mumbai", 5)
    print(f"5-day forecast: {len(forecast)} days")
