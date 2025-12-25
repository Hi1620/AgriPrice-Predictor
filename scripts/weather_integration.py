"""
Weather integration module for the FastAPI backend
Integrates enhanced weather data with price predictions
"""

from enhanced_weather_api import EnhancedWeatherAPI, WeatherImpact
from database import DatabaseManager
import logging
from typing import Dict, List, Optional
from datetime import datetime, timedelta
import json

logger = logging.getLogger(__name__)

class WeatherIntegration:
    """Integrates weather data with price prediction system"""
    
    def __init__(self, api_key: str = "demo_key"):
        self.weather_api = EnhancedWeatherAPI(api_key)
        self.db = DatabaseManager()
        
        # Weather impact weights for different commodities
        self.weather_weights = {
            "onion": {
                "temperature": 0.25,
                "humidity": 0.20,
                "rainfall": 0.30,
                "drought_stress": 0.15,
                "heat_stress": 0.10
            },
            "potato": {
                "temperature": 0.30,
                "humidity": 0.15,
                "rainfall": 0.25,
                "drought_stress": 0.20,
                "heat_stress": 0.10
            },
            "tomato": {
                "temperature": 0.20,
                "humidity": 0.25,
                "rainfall": 0.25,
                "drought_stress": 0.15,
                "heat_stress": 0.15
            }
        }
    
    def get_weather_features_for_prediction(self, city: str, commodity: str) -> Dict:
        """Get weather features formatted for ML prediction"""
        try:
            # Get comprehensive weather data
            weather_data = self.weather_api.get_comprehensive_weather(city)
            if not weather_data:
                logger.error(f"No weather data available for {city}")
                return {}
            
            # Get weather impact analysis
            impact = self.weather_api.analyze_weather_impact(weather_data, commodity)
            
            # Get extended forecast for trend analysis
            forecast = self.weather_api.get_extended_forecast(city, 7)
            
            # Calculate weather trend features
            weather_trends = self.calculate_weather_trends(forecast)
            
            # Prepare features for ML model
            weather_features = {
                # Current weather
                "current_temperature": weather_data.get("temperature", 25),
                "current_humidity": weather_data.get("humidity", 60),
                "current_rainfall": weather_data.get("rainfall", 0),
                "current_wind_speed": weather_data.get("wind_speed", 10),
                "current_pressure": weather_data.get("pressure", 1013),
                
                # Agricultural indices
                "heat_index": weather_data.get("heat_index", 25),
                "evapotranspiration": weather_data.get("evapotranspiration", 5),
                "soil_moisture_index": weather_data.get("soil_moisture_index", 0.5),
                "growing_degree_days": weather_data.get("growing_degree_days", 15),
                "heat_stress_index": weather_data.get("heat_stress_index", 0),
                "drought_stress_index": weather_data.get("drought_stress_index", 0),
                
                # Impact analysis
                "temperature_stress": impact.temperature_stress,
                "moisture_stress": impact.moisture_stress,
                "overall_weather_impact": self.encode_impact(impact.overall_impact),
                
                # Weather trends (7-day forecast)
                "temp_trend": weather_trends.get("temperature_trend", 0),
                "humidity_trend": weather_trends.get("humidity_trend", 0),
                "rainfall_forecast": weather_trends.get("total_rainfall_forecast", 0),
                "avg_temp_forecast": weather_trends.get("avg_temperature_forecast", 25),
                
                # Seasonal and location factors
                "agricultural_suitability": self.encode_suitability(
                    weather_data.get("agricultural_suitability", "moderate")
                ),
                "zone_type": self.encode_zone(weather_data.get("zone_info", {}).get("zone", "plains"))
            }
            
            logger.info(f"Generated weather features for {commodity} in {city}")
            return weather_features
            
        except Exception as e:
            logger.error(f"Error generating weather features: {e}")
            return {}
    
    def calculate_weather_trends(self, forecast: List[Dict]) -> Dict:
        """Calculate weather trends from forecast data"""
        if not forecast:
            return {}
        
        try:
            temperatures = [day.get("temperature", 25) for day in forecast]
            humidity_values = [day.get("humidity", 60) for day in forecast]
            rainfall_values = [day.get("rainfall", 0) for day in forecast]
            
            # Calculate trends (simple linear regression slope)
            days = list(range(len(temperatures)))
            
            temp_trend = self.calculate_trend(days, temperatures)
            humidity_trend = self.calculate_trend(days, humidity_values)
            
            trends = {
                "temperature_trend": temp_trend,
                "humidity_trend": humidity_trend,
                "total_rainfall_forecast": sum(rainfall_values),
                "avg_temperature_forecast": sum(temperatures) / len(temperatures),
                "avg_humidity_forecast": sum(humidity_values) / len(humidity_values),
                "rainy_days_forecast": sum(1 for r in rainfall_values if r > 1)
            }
            
            return trends
            
        except Exception as e:
            logger.error(f"Error calculating weather trends: {e}")
            return {}
    
    def calculate_trend(self, x_values: List[float], y_values: List[float]) -> float:
        """Calculate linear trend (slope) for time series data"""
        if len(x_values) != len(y_values) or len(x_values) < 2:
            return 0
        
        n = len(x_values)
        sum_x = sum(x_values)
        sum_y = sum(y_values)
        sum_xy = sum(x * y for x, y in zip(x_values, y_values))
        sum_x2 = sum(x * x for x in x_values)
        
        # Linear regression slope
        slope = (n * sum_xy - sum_x * sum_y) / (n * sum_x2 - sum_x * sum_x)
        return slope
    
    def encode_impact(self, impact: str) -> float:
        """Encode weather impact as numeric value"""
        impact_map = {
            "positive": 1.0,
            "neutral": 0.0,
            "negative": -1.0
        }
        return impact_map.get(impact, 0.0)
    
    def encode_suitability(self, suitability: str) -> float:
        """Encode agricultural suitability as numeric value"""
        suitability_map = {
            "excellent": 1.0,
            "good": 0.75,
            "moderate": 0.5,
            "poor": 0.25,
            "very_poor": 0.0
        }
        return suitability_map.get(suitability, 0.5)
    
    def encode_zone(self, zone: str) -> float:
        """Encode agricultural zone as numeric value"""
        zone_map = {
            "coastal": 0.8,
            "plateau": 0.6,
            "plains": 0.4,
            "arid": 0.2,
            "delta": 1.0
        }
        return zone_map.get(zone, 0.4)
    
    def calculate_weather_price_impact(self, weather_features: Dict, commodity: str, base_price: float) -> Dict:
        """Calculate weather impact on price"""
        try:
            weights = self.weather_weights.get(commodity, self.weather_weights["onion"])
            
            # Calculate weighted impact score
            impact_score = 0
            
            # Temperature impact
            temp_stress = weather_features.get("temperature_stress", 0)
            impact_score += temp_stress * weights["temperature"]
            
            # Humidity impact
            moisture_stress = weather_features.get("moisture_stress", 0)
            impact_score += moisture_stress * weights["humidity"]
            
            # Rainfall impact (current + forecast)
            current_rainfall = weather_features.get("current_rainfall", 0)
            forecast_rainfall = weather_features.get("rainfall_forecast", 0)
            
            # Excessive rainfall increases prices (supply disruption)
            rainfall_impact = min(1.0, (current_rainfall + forecast_rainfall / 7) / 15)
            impact_score += rainfall_impact * weights["rainfall"]
            
            # Drought stress impact
            drought_stress = weather_features.get("drought_stress_index", 0)
            impact_score += drought_stress * weights["drought_stress"]
            
            # Heat stress impact
            heat_stress = weather_features.get("heat_stress_index", 0)
            impact_score += heat_stress * weights["heat_stress"]
            
            # Convert impact score to price multiplier
            # Impact score ranges from 0 (no impact) to 1 (maximum impact)
            # Price multiplier: 1.0 (no change) to 1.3 (30% increase)
            price_multiplier = 1.0 + (impact_score * 0.3)
            
            # Calculate adjusted price
            adjusted_price = base_price * price_multiplier
            
            # Price impact analysis
            price_change_percent = ((adjusted_price - base_price) / base_price) * 100
            
            impact_analysis = {
                "weather_impact_score": round(impact_score, 3),
                "price_multiplier": round(price_multiplier, 3),
                "base_price": base_price,
                "weather_adjusted_price": round(adjusted_price, 2),
                "price_change_percent": round(price_change_percent, 2),
                "impact_factors": {
                    "temperature_impact": round(temp_stress * weights["temperature"], 3),
                    "moisture_impact": round(moisture_stress * weights["humidity"], 3),
                    "rainfall_impact": round(rainfall_impact * weights["rainfall"], 3),
                    "drought_impact": round(drought_stress * weights["drought_stress"], 3),
                    "heat_impact": round(heat_stress * weights["heat_stress"], 3)
                }
            }
            
            return impact_analysis
            
        except Exception as e:
            logger.error(f"Error calculating weather price impact: {e}")
            return {}
    
    def get_weather_alerts(self, city: str, commodity: str) -> List[Dict]:
        """Get weather alerts for agricultural planning"""
        try:
            weather_data = self.weather_api.get_comprehensive_weather(city)
            impact = self.weather_api.analyze_weather_impact(weather_data, commodity)
            forecast = self.weather_api.get_extended_forecast(city, 7)
            
            alerts = []
            
            # Current weather alerts
            if impact.temperature_stress > 0.7:
                alerts.append({
                    "type": "temperature",
                    "severity": "high",
                    "message": f"High temperature stress detected for {commodity}",
                    "recommendations": impact.recommendations
                })
            
            if impact.moisture_stress > 0.7:
                alerts.append({
                    "type": "moisture",
                    "severity": "high", 
                    "message": f"Moisture stress detected for {commodity}",
                    "recommendations": impact.recommendations
                })
            
            # Forecast-based alerts
            upcoming_rainfall = sum(day.get("rainfall", 0) for day in forecast[:3])
            if upcoming_rainfall > 30:
                alerts.append({
                    "type": "rainfall",
                    "severity": "medium",
                    "message": f"Heavy rainfall expected in next 3 days ({upcoming_rainfall:.1f}mm)",
                    "recommendations": ["Ensure proper drainage", "Harvest ready crops"]
                })
            
            upcoming_temps = [day.get("temperature", 25) for day in forecast[:3]]
            max_temp = max(upcoming_temps)
            if max_temp > 40:
                alerts.append({
                    "type": "heat_wave",
                    "severity": "high",
                    "message": f"Heat wave expected (max temp: {max_temp:.1f}°C)",
                    "recommendations": ["Increase irrigation", "Provide shade protection"]
                })
            
            return alerts
            
        except Exception as e:
            logger.error(f"Error generating weather alerts: {e}")
            return []

# Test weather integration
if __name__ == "__main__":
    integration = WeatherIntegration()
    
    print("Testing Weather Integration...")
    
    # Test weather features
    features = integration.get_weather_features_for_prediction("Mumbai", "onion")
    print(f"Weather features count: {len(features)}")
    
    # Test price impact
    impact = integration.calculate_weather_price_impact(features, "onion", 2500)
    print(f"Weather price impact: {impact.get('price_change_percent', 0):.1f}%")
    
    # Test weather alerts
    alerts = integration.get_weather_alerts("Mumbai", "onion")
    print(f"Weather alerts: {len(alerts)}")
    
    print("Weather Integration testing completed")
