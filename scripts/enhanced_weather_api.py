"""
Enhanced OpenWeatherMap API integration with advanced weather analytics
Includes weather impact analysis and agricultural weather indices
"""

import requests
import json
import numpy as np
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Tuple
import logging
from dataclasses import dataclass

logger = logging.getLogger(__name__)

@dataclass
class WeatherImpact:
    """Weather impact analysis for agricultural commodities"""
    temperature_stress: float  # 0-1 scale
    moisture_stress: float     # 0-1 scale
    overall_impact: str        # positive, negative, neutral
    risk_factors: List[str]
    recommendations: List[str]

class EnhancedWeatherAPI:
    """Enhanced weather API with agricultural analytics"""
    
    def __init__(self, api_key: str = "demo_key"):
        self.api_key = api_key
        self.base_url = "http://api.openweathermap.org/data/2.5"
        
        # Agricultural weather thresholds for different crops
        self.crop_thresholds = {
            "onion": {
                "optimal_temp_range": (15, 25),
                "critical_temp_high": 35,
                "critical_temp_low": 5,
                "optimal_humidity_range": (60, 80),
                "rainfall_tolerance": 15,  # mm per day
                "drought_threshold": 2     # days without rain
            },
            "potato": {
                "optimal_temp_range": (15, 20),
                "critical_temp_high": 30,
                "critical_temp_low": 2,
                "optimal_humidity_range": (70, 85),
                "rainfall_tolerance": 12,
                "drought_threshold": 3
            },
            "tomato": {
                "optimal_temp_range": (20, 30),
                "critical_temp_high": 40,
                "critical_temp_low": 10,
                "optimal_humidity_range": (65, 75),
                "rainfall_tolerance": 10,
                "drought_threshold": 2
            },
            "cabbage": {
                "optimal_temp_range": (15, 25),
                "critical_temp_high": 32,
                "critical_temp_low": 0,
                "optimal_humidity_range": (60, 80),
                "rainfall_tolerance": 20,
                "drought_threshold": 4
            },
            "cauliflower": {
                "optimal_temp_range": (15, 20),
                "critical_temp_high": 28,
                "critical_temp_low": 5,
                "optimal_humidity_range": (70, 85),
                "rainfall_tolerance": 18,
                "drought_threshold": 3
            }
        }
        
        # City coordinates with agricultural zones
        self.agricultural_zones = {
            "Mumbai": {"lat": 19.0760, "lon": 72.8777, "zone": "coastal", "elevation": 14},
            "Pune": {"lat": 18.5204, "lon": 73.8567, "zone": "plateau", "elevation": 560},
            "Chennai": {"lat": 13.0827, "lon": 80.2707, "zone": "coastal", "elevation": 6},
            "Bangalore": {"lat": 12.9716, "lon": 77.5946, "zone": "plateau", "elevation": 920},
            "Kolkata": {"lat": 22.5726, "lon": 88.3639, "zone": "delta", "elevation": 9},
            "Ahmedabad": {"lat": 23.0225, "lon": 72.5714, "zone": "arid", "elevation": 53},
            "Lucknow": {"lat": 26.8467, "lon": 80.9462, "zone": "plains", "elevation": 123}
        }
    
    def get_comprehensive_weather(self, city: str) -> Dict:
        """Get comprehensive weather data with agricultural metrics"""
        try:
            basic_weather = self.get_current_weather(city)
            if not basic_weather:
                return {}
            
            # Add agricultural indices
            agricultural_data = self.calculate_agricultural_indices(basic_weather, city)
            
            # Combine data
            comprehensive_weather = {
                **basic_weather,
                **agricultural_data,
                "zone_info": self.agricultural_zones.get(city, {}),
                "data_quality": "high",
                "last_updated": datetime.now().isoformat()
            }
            
            return comprehensive_weather
            
        except Exception as e:
            logger.error(f"Error getting comprehensive weather for {city}: {e}")
            return {}
    
    def get_current_weather(self, city: str) -> Dict:
        """Get current weather data (enhanced from base class)"""
        try:
            if self.api_key == "demo_key":
                # Enhanced mock data with more realistic patterns
                import random
                
                zone_info = self.agricultural_zones.get(city, {})
                zone = zone_info.get("zone", "plains")
                
                # Zone-specific weather patterns
                if zone == "coastal":
                    temp_base = 28
                    humidity_base = 75
                    rainfall_prob = 0.3
                elif zone == "arid":
                    temp_base = 32
                    humidity_base = 45
                    rainfall_prob = 0.1
                elif zone == "plateau":
                    temp_base = 24
                    humidity_base = 65
                    rainfall_prob = 0.2
                else:  # plains, delta
                    temp_base = 26
                    humidity_base = 70
                    rainfall_prob = 0.25
                
                # Add seasonal variation
                month = datetime.now().month
                if month in [12, 1, 2]:  # Winter
                    temp_base -= 8
                    humidity_base -= 10
                elif month in [3, 4, 5]:  # Summer
                    temp_base += 6
                    humidity_base -= 15
                elif month in [6, 7, 8, 9]:  # Monsoon
                    temp_base -= 2
                    humidity_base += 15
                    rainfall_prob = 0.6
                
                mock_weather = {
                    "city": city,
                    "temperature": round(temp_base + random.uniform(-5, 5), 1),
                    "humidity": max(30, min(95, humidity_base + random.randint(-15, 15))),
                    "rainfall": round(random.exponential(3) if random.random() < rainfall_prob else 0, 1),
                    "wind_speed": round(random.uniform(5, 25), 1),
                    "pressure": random.randint(995, 1025),
                    "uv_index": random.randint(1, 11),
                    "visibility": round(random.uniform(5, 15), 1),
                    "description": random.choice([
                        "Clear sky", "Few clouds", "Scattered clouds", 
                        "Broken clouds", "Light rain", "Moderate rain"
                    ]),
                    "timestamp": datetime.now().isoformat()
                }
                
                logger.info(f"Generated enhanced mock weather data for {city}")
                return mock_weather
            
            # Real API implementation would go here
            return self._fetch_real_weather_data(city)
            
        except Exception as e:
            logger.error(f"Error fetching weather data for {city}: {e}")
            return {}
    
    def _fetch_real_weather_data(self, city: str) -> Dict:
        """Fetch real weather data from OpenWeatherMap API"""
        coords = self.agricultural_zones.get(city)
        if not coords:
            logger.error(f"Coordinates not found for city: {city}")
            return {}
        
        try:
            # Current weather
            current_url = f"{self.base_url}/weather"
            current_params = {
                "lat": coords["lat"],
                "lon": coords["lon"],
                "appid": self.api_key,
                "units": "metric"
            }
            
            response = requests.get(current_url, params=current_params, timeout=10)
            response.raise_for_status()
            data = response.json()
            
            # UV Index (separate API call)
            uv_url = f"{self.base_url}/uvi"
            uv_params = {
                "lat": coords["lat"],
                "lon": coords["lon"],
                "appid": self.api_key
            }
            
            uv_response = requests.get(uv_url, params=uv_params, timeout=10)
            uv_data = uv_response.json() if uv_response.status_code == 200 else {}
            
            weather_data = {
                "city": city,
                "temperature": data["main"]["temp"],
                "humidity": data["main"]["humidity"],
                "rainfall": data.get("rain", {}).get("1h", 0),
                "wind_speed": data["wind"]["speed"],
                "pressure": data["main"]["pressure"],
                "uv_index": uv_data.get("value", 0),
                "visibility": data.get("visibility", 10000) / 1000,  # Convert to km
                "description": data["weather"][0]["description"],
                "timestamp": datetime.now().isoformat()
            }
            
            return weather_data
            
        except Exception as e:
            logger.error(f"Error fetching real weather data for {city}: {e}")
            return {}
    
    def calculate_agricultural_indices(self, weather_data: Dict, city: str) -> Dict:
        """Calculate agricultural weather indices"""
        try:
            temp = weather_data.get("temperature", 25)
            humidity = weather_data.get("humidity", 60)
            rainfall = weather_data.get("rainfall", 0)
            wind_speed = weather_data.get("wind_speed", 10)
            uv_index = weather_data.get("uv_index", 5)
            
            # Heat Index (feels like temperature)
            heat_index = self.calculate_heat_index(temp, humidity)
            
            # Evapotranspiration estimate (simplified Penman equation)
            et0 = self.calculate_evapotranspiration(temp, humidity, wind_speed, uv_index)
            
            # Soil moisture index (simplified)
            soil_moisture_index = self.calculate_soil_moisture_index(rainfall, et0, temp)
            
            # Growing Degree Days (base 10°C)
            gdd = max(0, (temp - 10))
            
            # Stress indices
            heat_stress = self.calculate_heat_stress(temp, humidity)
            drought_stress = self.calculate_drought_stress(rainfall, et0)
            
            agricultural_indices = {
                "heat_index": round(heat_index, 1),
                "evapotranspiration": round(et0, 2),
                "soil_moisture_index": round(soil_moisture_index, 2),
                "growing_degree_days": round(gdd, 1),
                "heat_stress_index": round(heat_stress, 2),
                "drought_stress_index": round(drought_stress, 2),
                "agricultural_suitability": self.get_agricultural_suitability(temp, humidity, rainfall)
            }
            
            return agricultural_indices
            
        except Exception as e:
            logger.error(f"Error calculating agricultural indices: {e}")
            return {}
    
    def calculate_heat_index(self, temp: float, humidity: float) -> float:
        """Calculate heat index (feels like temperature)"""
        if temp < 27:
            return temp
        
        # Simplified heat index formula
        hi = (temp * 1.1) + (0.047 * humidity)
        return hi
    
    def calculate_evapotranspiration(self, temp: float, humidity: float, wind_speed: float, uv_index: float) -> float:
        """Calculate reference evapotranspiration (ET0) in mm/day"""
        # Simplified Penman-Monteith equation
        delta = 4098 * (0.6108 * np.exp(17.27 * temp / (temp + 237.3))) / ((temp + 237.3) ** 2)
        gamma = 0.665  # Psychrometric constant
        
        # Net radiation (simplified using UV index)
        rn = uv_index * 0.5
        
        # Aerodynamic term
        u2 = wind_speed * 4.87 / np.log(67.8 * 10 - 5.42)  # Wind at 2m height
        
        # Vapor pressure deficit
        es = 0.6108 * np.exp(17.27 * temp / (temp + 237.3))
        ea = es * humidity / 100
        vpd = es - ea
        
        # ET0 calculation
        et0 = (0.408 * delta * rn + gamma * 900 / (temp + 273) * u2 * vpd) / (delta + gamma * (1 + 0.34 * u2))
        
        return max(0, et0)
    
    def calculate_soil_moisture_index(self, rainfall: float, et0: float, temp: float) -> float:
        """Calculate soil moisture index (0-1 scale)"""
        # Water balance approach
        water_input = rainfall
        water_loss = et0
        
        # Temperature factor (higher temp = more evaporation)
        temp_factor = 1 + (temp - 25) * 0.02
        adjusted_loss = water_loss * temp_factor
        
        # Soil moisture index
        smi = (water_input - adjusted_loss + 5) / 10  # Normalized to 0-1
        return max(0, min(1, smi))
    
    def calculate_heat_stress(self, temp: float, humidity: float) -> float:
        """Calculate heat stress index (0-1 scale)"""
        heat_index = self.calculate_heat_index(temp, humidity)
        
        if heat_index < 27:
            return 0
        elif heat_index < 32:
            return 0.2
        elif heat_index < 40:
            return 0.5
        elif heat_index < 46:
            return 0.8
        else:
            return 1.0
    
    def calculate_drought_stress(self, rainfall: float, et0: float) -> float:
        """Calculate drought stress index (0-1 scale)"""
        if rainfall >= et0:
            return 0
        
        deficit = et0 - rainfall
        stress = min(1.0, deficit / 10)  # Normalize to 0-1
        return stress
    
    def get_agricultural_suitability(self, temp: float, humidity: float, rainfall: float) -> str:
        """Get overall agricultural suitability rating"""
        heat_stress = self.calculate_heat_stress(temp, humidity)
        drought_stress = self.calculate_drought_stress(rainfall, 5)  # Assume ET0 = 5
        
        overall_stress = (heat_stress + drought_stress) / 2
        
        if overall_stress < 0.2:
            return "excellent"
        elif overall_stress < 0.4:
            return "good"
        elif overall_stress < 0.6:
            return "moderate"
        elif overall_stress < 0.8:
            return "poor"
        else:
            return "very_poor"
    
    def analyze_weather_impact(self, weather_data: Dict, commodity: str) -> WeatherImpact:
        """Analyze weather impact on specific commodity"""
        try:
            thresholds = self.crop_thresholds.get(commodity, self.crop_thresholds["onion"])
            
            temp = weather_data.get("temperature", 25)
            humidity = weather_data.get("humidity", 60)
            rainfall = weather_data.get("rainfall", 0)
            
            # Temperature stress analysis
            temp_min, temp_max = thresholds["optimal_temp_range"]
            if temp_min <= temp <= temp_max:
                temp_stress = 0
            elif temp < thresholds["critical_temp_low"] or temp > thresholds["critical_temp_high"]:
                temp_stress = 1.0
            else:
                # Linear interpolation for moderate stress
                if temp < temp_min:
                    temp_stress = (temp_min - temp) / (temp_min - thresholds["critical_temp_low"])
                else:
                    temp_stress = (temp - temp_max) / (thresholds["critical_temp_high"] - temp_max)
                temp_stress = min(1.0, max(0, temp_stress))
            
            # Moisture stress analysis
            humidity_min, humidity_max = thresholds["optimal_humidity_range"]
            if humidity_min <= humidity <= humidity_max and rainfall <= thresholds["rainfall_tolerance"]:
                moisture_stress = 0
            else:
                humidity_stress = 0
                if humidity < humidity_min:
                    humidity_stress = (humidity_min - humidity) / humidity_min
                elif humidity > humidity_max:
                    humidity_stress = (humidity - humidity_max) / (100 - humidity_max)
                
                rainfall_stress = max(0, (rainfall - thresholds["rainfall_tolerance"]) / 20)
                
                moisture_stress = min(1.0, max(humidity_stress, rainfall_stress))
            
            # Overall impact assessment
            overall_stress = (temp_stress + moisture_stress) / 2
            
            if overall_stress < 0.2:
                impact = "positive"
            elif overall_stress < 0.6:
                impact = "neutral"
            else:
                impact = "negative"
            
            # Risk factors
            risk_factors = []
            if temp_stress > 0.5:
                if temp > temp_max:
                    risk_factors.append("High temperature stress")
                else:
                    risk_factors.append("Low temperature stress")
            
            if moisture_stress > 0.5:
                if humidity < humidity_min:
                    risk_factors.append("Low humidity stress")
                elif humidity > humidity_max:
                    risk_factors.append("High humidity stress")
                if rainfall > thresholds["rainfall_tolerance"]:
                    risk_factors.append("Excessive rainfall")
            
            # Recommendations
            recommendations = []
            if temp_stress > 0.3:
                if temp > temp_max:
                    recommendations.append("Consider shade nets or cooling measures")
                else:
                    recommendations.append("Protect crops from cold damage")
            
            if moisture_stress > 0.3:
                if humidity < humidity_min:
                    recommendations.append("Increase irrigation frequency")
                elif rainfall > thresholds["rainfall_tolerance"]:
                    recommendations.append("Ensure proper drainage")
            
            return WeatherImpact(
                temperature_stress=temp_stress,
                moisture_stress=moisture_stress,
                overall_impact=impact,
                risk_factors=risk_factors,
                recommendations=recommendations
            )
            
        except Exception as e:
            logger.error(f"Error analyzing weather impact: {e}")
            return WeatherImpact(0, 0, "neutral", [], [])
    
    def get_extended_forecast(self, city: str, days: int = 14) -> List[Dict]:
        """Get extended weather forecast with agricultural metrics"""
        try:
            basic_forecast = self.get_forecast(city, days)
            
            enhanced_forecast = []
            for day_data in basic_forecast:
                # Add agricultural indices for each day
                agricultural_data = self.calculate_agricultural_indices(day_data, city)
                
                enhanced_day = {
                    **day_data,
                    **agricultural_data
                }
                
                enhanced_forecast.append(enhanced_day)
            
            return enhanced_forecast
            
        except Exception as e:
            logger.error(f"Error getting extended forecast for {city}: {e}")
            return []
    
    def get_forecast(self, city: str, days: int = 7) -> List[Dict]:
        """Get basic weather forecast (enhanced from base class)"""
        try:
            if self.api_key == "demo_key":
                # Enhanced mock forecast with realistic patterns
                import random
                
                zone_info = self.agricultural_zones.get(city, {})
                zone = zone_info.get("zone", "plains")
                
                forecast = []
                for i in range(days):
                    date = (datetime.now() + timedelta(days=i)).strftime("%Y-%m-%d")
                    
                    # Base weather for zone
                    if zone == "coastal":
                        temp_base = 28 + random.uniform(-3, 3)
                        humidity_base = 75 + random.randint(-10, 10)
                        rainfall_prob = 0.3
                    elif zone == "arid":
                        temp_base = 32 + random.uniform(-4, 4)
                        humidity_base = 45 + random.randint(-8, 8)
                        rainfall_prob = 0.1
                    else:
                        temp_base = 26 + random.uniform(-4, 4)
                        humidity_base = 65 + random.randint(-10, 10)
                        rainfall_prob = 0.25
                    
                    # Add day-to-day variation
                    temp_variation = random.uniform(-2, 2)
                    
                    forecast.append({
                        "date": date,
                        "temperature": round(temp_base + temp_variation, 1),
                        "humidity": max(30, min(95, humidity_base)),
                        "rainfall": round(random.exponential(2) if random.random() < rainfall_prob else 0, 1),
                        "wind_speed": round(random.uniform(8, 20), 1),
                        "uv_index": random.randint(3, 10),
                        "description": random.choice([
                            "Clear", "Partly cloudy", "Cloudy", "Light rain", "Moderate rain"
                        ])
                    })
                
                logger.info(f"Generated enhanced mock forecast for {city} ({days} days)")
                return forecast
            
            # Real API implementation would go here
            return self._fetch_real_forecast_data(city, days)
            
        except Exception as e:
            logger.error(f"Error fetching forecast for {city}: {e}")
            return []
    
    def _fetch_real_forecast_data(self, city: str, days: int) -> List[Dict]:
        """Fetch real forecast data from OpenWeatherMap API"""
        coords = self.agricultural_zones.get(city)
        if not coords:
            return []
        
        try:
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
            
            # Process forecast data
            forecast = []
            processed_dates = set()
            
            for item in data["list"]:
                forecast_date = datetime.fromtimestamp(item["dt"]).strftime("%Y-%m-%d")
                
                # Take one forecast per day (usually the midday one)
                if forecast_date not in processed_dates and len(forecast) < days:
                    forecast.append({
                        "date": forecast_date,
                        "temperature": item["main"]["temp"],
                        "humidity": item["main"]["humidity"],
                        "rainfall": item.get("rain", {}).get("3h", 0),
                        "wind_speed": item["wind"]["speed"],
                        "description": item["weather"][0]["description"]
                    })
                    processed_dates.add(forecast_date)
            
            return forecast
            
        except Exception as e:
            logger.error(f"Error fetching real forecast data for {city}: {e}")
            return []

# Test the enhanced weather API
if __name__ == "__main__":
    weather_api = EnhancedWeatherAPI()
    
    print("Testing Enhanced Weather API...")
    
    # Test comprehensive weather
    comprehensive = weather_api.get_comprehensive_weather("Mumbai")
    print(f"Mumbai comprehensive weather: {comprehensive.get('temperature', 'N/A')}°C")
    print(f"Agricultural suitability: {comprehensive.get('agricultural_suitability', 'N/A')}")
    
    # Test weather impact analysis
    impact = weather_api.analyze_weather_impact(comprehensive, "onion")
    print(f"Weather impact on onions: {impact.overall_impact}")
    print(f"Risk factors: {impact.risk_factors}")
    
    # Test extended forecast
    extended_forecast = weather_api.get_extended_forecast("Mumbai", 7)
    print(f"7-day extended forecast: {len(extended_forecast)} days")
    
    print("Enhanced Weather API testing completed")
