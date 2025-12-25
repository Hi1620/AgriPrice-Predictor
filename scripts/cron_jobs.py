"""
Cron jobs for automated data refresh and model retraining
Handles daily data updates from AGMARKNET and weather APIs
"""

import schedule
import time
import logging
from datetime import datetime
from agmarknet_scraper import AGMARKNETScraper
from weather_api import WeatherAPI
from database import DatabaseManager
from ml_models import ModelManager, generate_sample_data
import json

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('cron_jobs.log'),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)

class CronJobManager:
    """Manages automated data refresh and model updates"""
    
    def __init__(self):
        self.scraper = AGMARKNETScraper()
        self.weather_api = WeatherAPI()
        self.db = DatabaseManager()
        self.model_manager = ModelManager()
        
        # Cities to fetch weather data for
        self.cities = ["Mumbai", "Pune", "Chennai", "Bangalore", "Kolkata", "Ahmedabad", "Lucknow"]
        
        # Commodities to update
        self.commodities = ["onion", "potato", "tomato", "cabbage", "cauliflower"]
        
        # Markets to monitor
        self.markets = [
            ("Maharashtra", "Pune", "Pune Market"),
            ("Maharashtra", "Mumbai", "Vashi Market"),
            ("Karnataka", "Bangalore", "KR Market"),
            ("Tamil Nadu", "Chennai", "Koyambedu Market"),
            ("Gujarat", "Ahmedabad", "Jamalpur Market")
        ]
    
    def refresh_commodity_data(self):
        """Refresh commodity and location data"""
        try:
            logger.info("Starting commodity data refresh...")
            
            # Get fresh commodity data
            commodities = self.scraper.get_commodities()
            if commodities:
                self.db.insert_commodities(commodities)
                logger.info(f"Updated {len(commodities)} commodities")
            
            # Get fresh location data
            locations = self.scraper.get_states_districts_markets()
            if locations:
                self.db.insert_locations(locations)
                logger.info("Updated location data")
            
            logger.info("Commodity data refresh completed")
            
        except Exception as e:
            logger.error(f"Error refreshing commodity data: {e}")
    
    def refresh_price_data(self):
        """Refresh price data for all monitored markets"""
        try:
            logger.info("Starting price data refresh...")
            
            updated_count = 0
            
            for commodity in self.commodities:
                for state, district, market in self.markets:
                    try:
                        # Get live prices
                        price_data = self.scraper.get_live_prices(commodity, state, district, market)
                        
                        if price_data:
                            self.db.insert_price_data(price_data)
                            updated_count += 1
                            logger.info(f"Updated prices for {commodity} in {market}")
                        
                        # Small delay to avoid overwhelming the server
                        time.sleep(1)
                        
                    except Exception as e:
                        logger.error(f"Error updating prices for {commodity} in {market}: {e}")
                        continue
            
            logger.info(f"Price data refresh completed. Updated {updated_count} records")
            
        except Exception as e:
            logger.error(f"Error refreshing price data: {e}")
    
    def refresh_weather_data(self):
        """Refresh weather data for all monitored cities"""
        try:
            logger.info("Starting weather data refresh...")
            
            updated_count = 0
            
            for city in self.cities:
                try:
                    # Get current weather
                    weather_data = self.weather_api.get_current_weather(city)
                    
                    if weather_data:
                        self.db.insert_weather_data(weather_data)
                        updated_count += 1
                        logger.info(f"Updated weather for {city}")
                    
                    # Small delay between API calls
                    time.sleep(0.5)
                    
                except Exception as e:
                    logger.error(f"Error updating weather for {city}: {e}")
                    continue
            
            logger.info(f"Weather data refresh completed. Updated {updated_count} records")
            
        except Exception as e:
            logger.error(f"Error refreshing weather data: {e}")
    
    def retrain_models(self):
        """Retrain ML models with latest data"""
        try:
            logger.info("Starting model retraining...")
            
            retrained_count = 0
            
            for commodity in self.commodities:
                try:
                    # Generate sample data (in production, fetch from database)
                    sample_data = generate_sample_data(commodity, days=365)
                    
                    # Train model
                    metrics = self.model_manager.train_commodity_model(commodity, sample_data)
                    
                    if metrics:
                        retrained_count += 1
                        logger.info(f"Retrained model for {commodity}. MAE: {metrics.get('mae', 'N/A'):.2f}")
                    
                except Exception as e:
                    logger.error(f"Error retraining model for {commodity}: {e}")
                    continue
            
            logger.info(f"Model retraining completed. Retrained {retrained_count} models")
            
        except Exception as e:
            logger.error(f"Error retraining models: {e}")
    
    def daily_data_refresh(self):
        """Complete daily data refresh job"""
        logger.info("=== Starting Daily Data Refresh ===")
        
        start_time = datetime.now()
        
        # Refresh all data
        self.refresh_commodity_data()
        self.refresh_price_data()
        self.refresh_weather_data()
        
        end_time = datetime.now()
        duration = (end_time - start_time).total_seconds()
        
        logger.info(f"=== Daily Data Refresh Completed in {duration:.2f} seconds ===")
    
    def weekly_model_retrain(self):
        """Weekly model retraining job"""
        logger.info("=== Starting Weekly Model Retraining ===")
        
        start_time = datetime.now()
        
        self.retrain_models()
        
        end_time = datetime.now()
        duration = (end_time - start_time).total_seconds()
        
        logger.info(f"=== Weekly Model Retraining Completed in {duration:.2f} seconds ===")
    
    def setup_schedule(self):
        """Setup scheduled jobs"""
        # Daily data refresh at 6:00 AM
        schedule.every().day.at("06:00").do(self.daily_data_refresh)
        
        # Weekly model retraining on Sunday at 2:00 AM
        schedule.every().sunday.at("02:00").do(self.weekly_model_retrain)
        
        # Hourly price updates during market hours (9 AM to 6 PM)
        for hour in range(9, 19):
            schedule.every().day.at(f"{hour:02d}:00").do(self.refresh_price_data)
        
        logger.info("Scheduled jobs configured:")
        logger.info("- Daily data refresh: 6:00 AM")
        logger.info("- Hourly price updates: 9:00 AM - 6:00 PM")
        logger.info("- Weekly model retraining: Sunday 2:00 AM")
    
    def run_scheduler(self):
        """Run the job scheduler"""
        logger.info("Starting cron job scheduler...")
        
        while True:
            try:
                schedule.run_pending()
                time.sleep(60)  # Check every minute
            except KeyboardInterrupt:
                logger.info("Scheduler stopped by user")
                break
            except Exception as e:
                logger.error(f"Error in scheduler: {e}")
                time.sleep(60)  # Continue after error

def run_manual_refresh():
    """Run manual data refresh for testing"""
    cron_manager = CronJobManager()
    
    print("Running manual data refresh...")
    cron_manager.daily_data_refresh()
    print("Manual refresh completed")

if __name__ == "__main__":
    import sys
    
    if len(sys.argv) > 1 and sys.argv[1] == "manual":
        run_manual_refresh()
    else:
        # Run scheduler
        cron_manager = CronJobManager()
        cron_manager.setup_schedule()
        cron_manager.run_scheduler()
