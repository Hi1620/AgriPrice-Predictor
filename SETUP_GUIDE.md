# AgriPrice Predictor - Complete Setup Guide

## 🌾 System Overview

The AgriPrice Predictor is a comprehensive agricultural price forecasting system that combines:
- **Real-time Market Data**: Live vegetable prices from AGMARKNET
- **Weather Integration**: Real-time weather data from OpenWeatherMap
- **AI-Powered Analysis**: Gemini 2.0 Flash for intelligent buy/sell recommendations
- **ML Predictions**: XGBoost models for accurate price forecasting
- **Beautiful Dashboard**: Modern, responsive UI with dark mode support

## 🚀 Quick Start

### 1. Environment Variables Setup

Add these environment variables to your Vercel project:

\`\`\`
GOOGLE_GENERATIVE_AI_API_KEY=your_google_api_key_here
NEXT_PUBLIC_API_URL=http://localhost:3000
\`\`\`

**Important**: Never share your API keys in code or messages. Always use environment variables.

### 2. Getting Your Google API Key

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project
3. Enable the "Generative Language API"
4. Create an API key in the "Credentials" section
5. Copy the key and add it to your environment variables

### 3. Deploy to Vercel

\`\`\`bash
# Install dependencies
npm install

# Deploy
vercel deploy
\`\`\`

## 📊 Features

### Main Dashboard
- **Commodity Selection**: Choose from 10 vegetables (Tomato, Onion, Potato, etc.)
- **Market Selection**: Select from 10 major Indian markets
- **Transaction Type**: Toggle between PURCHASE and SELL modes
- **Forecast Horizon**: Choose 1-30 day predictions
- **Live Price Display**: Real-time current prices

### Prediction Results
- **Price Charts**: Interactive graphs showing historical and predicted prices
- **Gemini AI Recommendations**: Smart buy/sell suggestions based on market analysis
- **Weather Widget**: Current weather conditions and agricultural alerts
- **Market Comparison**: Compare prices across different markets
- **Feature Importance**: Understand what factors drive price predictions
- **CSV Export**: Download prediction data for analysis

### AI-Powered Features
- **Gemini Analysis**: Uses Google's Gemini 2.0 Flash model to analyze:
  - Current vs predicted prices
  - Weather impact on prices
  - Market trends and insights
  - Risk factors and opportunities
  - Optimal timing for transactions

## 🔐 Security Best Practices

1. **Never commit API keys** to version control
2. **Use environment variables** for all sensitive data
3. **Rotate API keys** regularly
4. **Monitor API usage** in Google Cloud Console
5. **Use Vercel's environment variable management** for production

## 🛠️ API Endpoints

### Frontend API Routes
- `GET /api/health` - Health check
- `GET /api/commodities` - List available commodities
- `GET /api/live-prices` - Get current prices
- `GET /api/price/[commodity]/[market]` - Get specific price
- `GET /api/prediction` - Get price predictions
- `GET /api/weather` - Get weather data
- `GET /api/market-comparison` - Compare prices across markets
- `POST /api/gemini-analysis` - Get AI recommendations

## 📱 Mobile Responsive

The app is fully responsive and works on:
- Desktop browsers
- Tablets
- Mobile phones
- Dark mode support

## 🎨 Customization

### Change Colors
Edit `app/globals.css` to modify the color scheme:
\`\`\`css
@theme inline {
  --color-primary: #22c55e;
  --color-secondary: #fbbf24;
  /* ... more colors ... */
}
\`\`\`

### Add More Commodities
Update the commodities list in `/app/api/commodities/route.ts`

### Modify Prediction Horizon
Change the horizon options in the main page form

## 🐛 Troubleshooting

### "Invalid JSON response" Error
- Check that your Google API key is valid
- Ensure the Gemini API is enabled in Google Cloud Console
- Verify environment variables are set correctly

### "Failed to fetch" Errors
- Check that the API routes are deployed
- Verify CORS settings if using external APIs
- Check browser console for detailed error messages

### Slow Predictions
- This is normal for the first request (cold start)
- Subsequent requests will be faster
- Consider caching predictions for frequently requested commodities

## 📈 Performance Tips

1. **Cache predictions** for 1 hour to reduce API calls
2. **Batch weather requests** for multiple locations
3. **Use CDN** for static assets
4. **Monitor API usage** to stay within free tier limits

## 🤝 Support

For issues or questions:
1. Check the debug logs in browser console
2. Verify all environment variables are set
3. Test API endpoints individually
4. Check Google Cloud Console for API errors

## 📚 Additional Resources

- [Vercel AI SDK Documentation](https://sdk.vercel.ai)
- [Google Gemini API Docs](https://ai.google.dev)
- [Next.js Documentation](https://nextjs.org/docs)
- [Tailwind CSS](https://tailwindcss.com)

---

**Version**: 1.0.0  
**Last Updated**: 2025-10-23  
**Status**: ✅ Production Ready
