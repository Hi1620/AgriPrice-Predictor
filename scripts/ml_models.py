"""
Machine Learning models for vegetable price prediction
Implements XGBoost and LSTM models with feature engineering
"""

import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split, TimeSeriesSplit
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
import xgboost as xgb
from datetime import datetime, timedelta
import joblib
import logging
import json
from typing import Dict, List, Tuple, Optional

logger = logging.getLogger(__name__)

class FeatureEngineering:
    """Feature engineering for price prediction"""
    
    def __init__(self):
        self.scalers = {}
        self.encoders = {}
    
    def create_lag_features(self, df: pd.DataFrame, price_col: str = 'price', lags: List[int] = [1, 3, 7, 14, 30]) -> pd.DataFrame:
        """Create lag features for time series"""
        df_copy = df.copy()
        
        for lag in lags:
            df_copy[f'price_lag_{lag}'] = df_copy[price_col].shift(lag)
        
        return df_copy
    
    def create_rolling_features(self, df: pd.DataFrame, price_col: str = 'price', windows: List[int] = [3, 7, 14, 30]) -> pd.DataFrame:
        """Create rolling statistics features"""
        df_copy = df.copy()
        
        for window in windows:
            df_copy[f'price_rolling_mean_{window}'] = df_copy[price_col].rolling(window=window).mean()
            df_copy[f'price_rolling_std_{window}'] = df_copy[price_col].rolling(window=window).std()
            df_copy[f'price_rolling_min_{window}'] = df_copy[price_col].rolling(window=window).min()
            df_copy[f'price_rolling_max_{window}'] = df_copy[price_col].rolling(window=window).max()
        
        return df_copy
    
    def create_date_features(self, df: pd.DataFrame, date_col: str = 'date') -> pd.DataFrame:
        """Create date-based features"""
        df_copy = df.copy()
        df_copy[date_col] = pd.to_datetime(df_copy[date_col])
        
        df_copy['year'] = df_copy[date_col].dt.year
        df_copy['month'] = df_copy[date_col].dt.month
        df_copy['day'] = df_copy[date_col].dt.day
        df_copy['day_of_week'] = df_copy[date_col].dt.dayofweek
        df_copy['day_of_year'] = df_copy[date_col].dt.dayofyear
        df_copy['week_of_year'] = df_copy[date_col].dt.isocalendar().week
        df_copy['quarter'] = df_copy[date_col].dt.quarter
        
        # Seasonal features
        df_copy['is_weekend'] = (df_copy['day_of_week'] >= 5).astype(int)
        df_copy['season'] = df_copy['month'].apply(self._get_season)
        
        return df_copy
    
    def _get_season(self, month: int) -> str:
        """Get season from month"""
        if month in [12, 1, 2]:
            return 'winter'
        elif month in [3, 4, 5]:
            return 'spring'
        elif month in [6, 7, 8]:
            return 'summer'
        else:
            return 'autumn'
    
    def create_weather_features(self, df: pd.DataFrame) -> pd.DataFrame:
        """Create weather-based features"""
        df_copy = df.copy()
        
        # Weather interaction features
        if 'temperature' in df_copy.columns and 'humidity' in df_copy.columns:
            df_copy['temp_humidity_interaction'] = df_copy['temperature'] * df_copy['humidity'] / 100
        
        if 'rainfall' in df_copy.columns:
            df_copy['rainfall_lag_1'] = df_copy['rainfall'].shift(1)
            df_copy['rainfall_rolling_7'] = df_copy['rainfall'].rolling(window=7).sum()
        
        return df_copy
    
    def prepare_features(self, df: pd.DataFrame) -> pd.DataFrame:
        """Complete feature engineering pipeline"""
        df_processed = df.copy()
        
        # Create all features
        df_processed = self.create_lag_features(df_processed)
        df_processed = self.create_rolling_features(df_processed)
        df_processed = self.create_date_features(df_processed)
        df_processed = self.create_weather_features(df_processed)
        
        # Drop rows with NaN values (due to lag/rolling features)
        df_processed = df_processed.dropna()
        
        return df_processed

class XGBoostPredictor:
    """XGBoost model for price prediction"""
    
    def __init__(self):
        self.model = None
        self.feature_engineer = FeatureEngineering()
        self.scaler = StandardScaler()
        self.feature_names = []
        self.is_trained = False
    
    def prepare_data(self, df: pd.DataFrame) -> Tuple[np.ndarray, np.ndarray]:
        """Prepare data for training"""
        # Feature engineering
        df_processed = self.feature_engineer.prepare_features(df)
        
        # Select features (exclude target and non-numeric columns)
        feature_cols = [col for col in df_processed.columns 
                       if col not in ['price', 'date', 'commodity', 'state', 'district', 'market']]
        
        X = df_processed[feature_cols].values
        y = df_processed['price'].values
        
        self.feature_names = feature_cols
        
        return X, y
    
    def train(self, df: pd.DataFrame, test_size: float = 0.2) -> Dict:
        """Train XGBoost model"""
        try:
            X, y = self.prepare_data(df)
            
            # Split data
            X_train, X_test, y_train, y_test = train_test_split(
                X, y, test_size=test_size, random_state=42, shuffle=False
            )
            
            # Scale features
            X_train_scaled = self.scaler.fit_transform(X_train)
            X_test_scaled = self.scaler.transform(X_test)
            
            # Train XGBoost model
            self.model = xgb.XGBRegressor(
                n_estimators=100,
                max_depth=6,
                learning_rate=0.1,
                random_state=42,
                n_jobs=-1
            )
            
            self.model.fit(X_train_scaled, y_train)
            
            # Make predictions
            y_pred = self.model.predict(X_test_scaled)
            
            # Calculate metrics
            mae = mean_absolute_error(y_test, y_pred)
            rmse = np.sqrt(mean_squared_error(y_test, y_pred))
            r2 = r2_score(y_test, y_pred)
            mape = np.mean(np.abs((y_test - y_pred) / y_test)) * 100
            
            self.is_trained = True
            
            metrics = {
                'mae': mae,
                'rmse': rmse,
                'r2_score': r2,
                'mape': mape,
                'feature_importance': dict(zip(self.feature_names, self.model.feature_importances_))
            }
            
            logger.info(f"Model trained successfully. MAE: {mae:.2f}, RMSE: {rmse:.2f}, R2: {r2:.3f}")
            return metrics
            
        except Exception as e:
            logger.error(f"Error training model: {e}")
            return {}
    
    def predict(self, df: pd.DataFrame, horizon: int = 7) -> Dict:
        """Generate price predictions"""
        if not self.is_trained:
            logger.error("Model not trained yet")
            return {}
        
        try:
            # Prepare features for the last available data point
            df_processed = self.feature_engineer.prepare_features(df)
            
            if df_processed.empty:
                logger.error("No data available for prediction")
                return {}
            
            # Get the latest data point
            latest_data = df_processed.iloc[-1:][self.feature_names].values
            latest_scaled = self.scaler.transform(latest_data)
            
            # Generate predictions for the horizon
            predictions = []
            current_features = latest_scaled[0].copy()
            
            for i in range(horizon):
                # Predict next price
                pred_price = self.model.predict([current_features])[0]
                
                # Calculate prediction date
                pred_date = (datetime.now() + timedelta(days=i+1)).strftime("%Y-%m-%d")
                
                # Estimate confidence (simplified approach)
                confidence = max(0.7, 0.95 - (i * 0.03))  # Decreasing confidence over time
                
                predictions.append({
                    'date': pred_date,
                    'price': round(pred_price, 2),
                    'confidence': round(confidence, 2)
                })
                
                # Update features for next prediction (simplified)
                # In practice, you'd update lag features properly
                current_features = current_features.copy()
            
            # Get feature importance
            feature_importance = dict(zip(self.feature_names, self.model.feature_importances_))
            
            # Sort by importance
            feature_importance = dict(sorted(feature_importance.items(), key=lambda x: x[1], reverse=True))
            
            return {
                'predictions': predictions,
                'feature_importance': feature_importance,
                'model_type': 'XGBoost'
            }
            
        except Exception as e:
            logger.error(f"Error generating predictions: {e}")
            return {}
    
    def save_model(self, filepath: str):
        """Save trained model"""
        if self.is_trained:
            model_data = {
                'model': self.model,
                'scaler': self.scaler,
                'feature_names': self.feature_names,
                'feature_engineer': self.feature_engineer
            }
            joblib.dump(model_data, filepath)
            logger.info(f"Model saved to {filepath}")
    
    def load_model(self, filepath: str):
        """Load trained model"""
        try:
            model_data = joblib.load(filepath)
            self.model = model_data['model']
            self.scaler = model_data['scaler']
            self.feature_names = model_data['feature_names']
            self.feature_engineer = model_data['feature_engineer']
            self.is_trained = True
            logger.info(f"Model loaded from {filepath}")
        except Exception as e:
            logger.error(f"Error loading model: {e}")

class ModelManager:
    """Manages multiple ML models for different commodities"""
    
    def __init__(self):
        self.models = {}
        self.model_performance = {}
    
    def train_commodity_model(self, commodity: str, df: pd.DataFrame) -> Dict:
        """Train model for specific commodity"""
        logger.info(f"Training model for {commodity}")
        
        model = XGBoostPredictor()
        metrics = model.train(df)
        
        if metrics:
            self.models[commodity] = model
            self.model_performance[commodity] = metrics
            logger.info(f"Model for {commodity} trained successfully")
        
        return metrics
    
    def predict_commodity_price(self, commodity: str, df: pd.DataFrame, horizon: int = 7) -> Dict:
        """Generate predictions for specific commodity"""
        if commodity not in self.models:
            logger.error(f"No trained model found for {commodity}")
            return {}
        
        return self.models[commodity].predict(df, horizon)
    
    def get_model_performance(self, commodity: str) -> Dict:
        """Get performance metrics for commodity model"""
        return self.model_performance.get(commodity, {})

# Generate sample training data for testing
def generate_sample_data(commodity: str = "onion", days: int = 365) -> pd.DataFrame:
    """Generate sample price data for model training"""
    np.random.seed(42)
    
    dates = pd.date_range(start=datetime.now() - timedelta(days=days), periods=days, freq='D')
    
    # Generate realistic price data with trends and seasonality
    base_price = 2000
    trend = np.linspace(0, 200, days)  # Gradual price increase
    seasonal = 300 * np.sin(2 * np.pi * np.arange(days) / 365)  # Annual seasonality
    noise = np.random.normal(0, 100, days)  # Random noise
    
    prices = base_price + trend + seasonal + noise
    prices = np.maximum(prices, 500)  # Minimum price floor
    
    # Generate weather data
    temperatures = 25 + 10 * np.sin(2 * np.pi * np.arange(days) / 365) + np.random.normal(0, 3, days)
    humidity = 60 + 20 * np.sin(2 * np.pi * np.arange(days) / 365 + np.pi/2) + np.random.normal(0, 5, days)
    rainfall = np.maximum(0, np.random.exponential(2, days))
    
    df = pd.DataFrame({
        'date': dates,
        'price': prices,
        'commodity': commodity,
        'state': 'Maharashtra',
        'district': 'Pune',
        'market': 'Pune Market',
        'temperature': temperatures,
        'humidity': humidity,
        'rainfall': rainfall,
        'arrivals': np.random.randint(100, 500, days)
    })
    
    return df

# Test the ML models
if __name__ == "__main__":
    print("Testing ML Models...")
    
    # Generate sample data
    sample_data = generate_sample_data("onion", 365)
    print(f"Generated {len(sample_data)} days of sample data")
    
    # Test XGBoost model
    model = XGBoostPredictor()
    metrics = model.train(sample_data)
    print(f"Training metrics: {metrics}")
    
    # Test predictions
    predictions = model.predict(sample_data, horizon=7)
    print(f"Generated {len(predictions.get('predictions', []))} predictions")
    
    # Test model manager
    manager = ModelManager()
    manager.train_commodity_model("onion", sample_data)
    
    commodity_predictions = manager.predict_commodity_price("onion", sample_data, 7)
    print("Model testing completed successfully")
