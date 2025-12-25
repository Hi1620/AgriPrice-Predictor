"""
Database management for AgriPrice Predictor
Handles SQLite/PostgreSQL operations for caching and data persistence
"""

import sqlite3
import pandas as pd
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Tuple
import json
import logging
import os

logger = logging.getLogger(__name__)

class DatabaseManager:
    def __init__(self, db_path: str = "agriprice.db"):
        self.db_path = db_path
        self.init_database()
    
    def init_database(self):
        """Initialize database with required tables"""
        try:
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.cursor()
                
                # Commodities table
                cursor.execute("""
                    CREATE TABLE IF NOT EXISTS commodities (
                        id TEXT PRIMARY KEY,
                        name TEXT NOT NULL,
                        category TEXT,
                        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                    )
                """)
                
                # Locations table (states, districts, markets)
                cursor.execute("""
                    CREATE TABLE IF NOT EXISTS locations (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        state TEXT NOT NULL,
                        district TEXT NOT NULL,
                        market TEXT NOT NULL,
                        latitude REAL,
                        longitude REAL,
                        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                        UNIQUE(state, district, market)
                    )
                """)
                
                # Price data table
                cursor.execute("""
                    CREATE TABLE IF NOT EXISTS price_data (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        commodity_id TEXT,
                        location_id INTEGER,
                        price REAL NOT NULL,
                        arrivals INTEGER,
                        date DATE NOT NULL,
                        source TEXT DEFAULT 'AGMARKNET',
                        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                        FOREIGN KEY (commodity_id) REFERENCES commodities (id),
                        FOREIGN KEY (location_id) REFERENCES locations (id),
                        UNIQUE(commodity_id, location_id, date)
                    )
                """)
                
                # Weather data table
                cursor.execute("""
                    CREATE TABLE IF NOT EXISTS weather_data (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        city TEXT NOT NULL,
                        temperature REAL,
                        humidity INTEGER,
                        rainfall REAL,
                        wind_speed REAL,
                        pressure INTEGER,
                        description TEXT,
                        date DATE NOT NULL,
                        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                        UNIQUE(city, date)
                    )
                """)
                
                # Predictions table
                cursor.execute("""
                    CREATE TABLE IF NOT EXISTS predictions (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        commodity_id TEXT,
                        location_id INTEGER,
                        prediction_date DATE NOT NULL,
                        predicted_price REAL NOT NULL,
                        confidence REAL,
                        model_version TEXT,
                        features_used TEXT, -- JSON string
                        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                        FOREIGN KEY (commodity_id) REFERENCES commodities (id),
                        FOREIGN KEY (location_id) REFERENCES locations (id)
                    )
                """)
                
                # Model performance table
                cursor.execute("""
                    CREATE TABLE IF NOT EXISTS model_performance (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        model_name TEXT NOT NULL,
                        commodity_id TEXT,
                        mae REAL,
                        rmse REAL,
                        mape REAL,
                        r2_score REAL,
                        training_date TIMESTAMP,
                        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                    )
                """)
                
                conn.commit()
                logger.info("Database initialized successfully")
                
        except Exception as e:
            logger.error(f"Error initializing database: {e}")
            raise
    
    def insert_commodities(self, commodities: List[Dict]):
        """Insert commodities data"""
        try:
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.cursor()
                
                for commodity in commodities:
                    cursor.execute("""
                        INSERT OR REPLACE INTO commodities (id, name, category)
                        VALUES (?, ?, ?)
                    """, (commodity["id"], commodity["name"], commodity.get("category")))
                
                conn.commit()
                logger.info(f"Inserted {len(commodities)} commodities")
                
        except Exception as e:
            logger.error(f"Error inserting commodities: {e}")
    
    def insert_locations(self, locations_data: Dict):
        """Insert locations hierarchy"""
        try:
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.cursor()
                
                for state, districts in locations_data.items():
                    for district, markets in districts.items():
                        for market in markets:
                            cursor.execute("""
                                INSERT OR REPLACE INTO locations (state, district, market)
                                VALUES (?, ?, ?)
                            """, (state, district, market))
                
                conn.commit()
                logger.info("Inserted location data")
                
        except Exception as e:
            logger.error(f"Error inserting locations: {e}")
    
    def insert_price_data(self, price_data: Dict):
        """Insert price data"""
        try:
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.cursor()
                
                # Get location ID
                cursor.execute("""
                    SELECT id FROM locations 
                    WHERE state = ? AND district = ? AND market = ?
                """, (price_data["state"], price_data["district"], price_data["market"]))
                
                location_result = cursor.fetchone()
                if not location_result:
                    logger.error("Location not found in database")
                    return
                
                location_id = location_result[0]
                
                # Insert current price
                cursor.execute("""
                    INSERT OR REPLACE INTO price_data 
                    (commodity_id, location_id, price, arrivals, date)
                    VALUES (?, ?, ?, ?, ?)
                """, (
                    price_data["commodity"],
                    location_id,
                    price_data["current_price"],
                    price_data.get("market_arrivals", 0),
                    datetime.now().date()
                ))
                
                # Insert historical prices
                for hist_price in price_data.get("historical_prices", []):
                    cursor.execute("""
                        INSERT OR REPLACE INTO price_data 
                        (commodity_id, location_id, price, arrivals, date)
                        VALUES (?, ?, ?, ?, ?)
                    """, (
                        price_data["commodity"],
                        location_id,
                        hist_price["price"],
                        hist_price.get("arrivals", 0),
                        hist_price["date"]
                    ))
                
                conn.commit()
                logger.info(f"Inserted price data for {price_data['commodity']}")
                
        except Exception as e:
            logger.error(f"Error inserting price data: {e}")
    
    def get_historical_prices(self, commodity_id: str, location_id: int, days: int = 30) -> List[Dict]:
        """Get historical price data"""
        try:
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.cursor()
                
                cursor.execute("""
                    SELECT price, arrivals, date 
                    FROM price_data 
                    WHERE commodity_id = ? AND location_id = ?
                    AND date >= date('now', '-{} days')
                    ORDER BY date DESC
                """.format(days), (commodity_id, location_id))
                
                results = cursor.fetchall()
                
                return [
                    {
                        "price": row[0],
                        "arrivals": row[1],
                        "date": row[2]
                    }
                    for row in results
                ]
                
        except Exception as e:
            logger.error(f"Error fetching historical prices: {e}")
            return []
    
    def insert_weather_data(self, weather_data: Dict):
        """Insert weather data"""
        try:
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.cursor()
                
                cursor.execute("""
                    INSERT OR REPLACE INTO weather_data 
                    (city, temperature, humidity, rainfall, wind_speed, pressure, description, date)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """, (
                    weather_data["city"],
                    weather_data.get("temperature"),
                    weather_data.get("humidity"),
                    weather_data.get("rainfall"),
                    weather_data.get("wind_speed"),
                    weather_data.get("pressure"),
                    weather_data.get("description"),
                    datetime.now().date()
                ))
                
                conn.commit()
                logger.info(f"Inserted weather data for {weather_data['city']}")
                
        except Exception as e:
            logger.error(f"Error inserting weather data: {e}")

# Test database operations
if __name__ == "__main__":
    db = DatabaseManager()
    
    # Test with sample data
    sample_commodities = [
        {"id": "onion", "name": "Onion", "category": "Vegetables"},
        {"id": "potato", "name": "Potato", "category": "Vegetables"}
    ]
    
    sample_locations = {
        "Maharashtra": {
            "Pune": ["Pune Market", "Hadapsar Market"]
        }
    }
    
    db.insert_commodities(sample_commodities)
    db.insert_locations(sample_locations)
    
    print("Database operations completed successfully")
