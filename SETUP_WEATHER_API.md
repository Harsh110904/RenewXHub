# 🌤️ Setting Up Real Weather Data Integration

## Get Free OpenWeatherMap API Key

### Step 1: Sign Up
1. Go to [OpenWeatherMap.org](https://openweathermap.org/api)
2. Click "Sign Up" (it's completely free!)
3. Create your account with email

### Step 2: Get API Key
1. After signing up, go to [API Keys section](https://home.openweathermap.org/api_keys)
2. Copy your default API key (it looks like: `a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6`)
3. The key may take up to 10 minutes to activate

### Step 3: Add to Your Project
1. Open `server/.env` file
2. Replace `your_openweather_api_key_here` with your actual API key:
   ```env
   OPENWEATHER_API_KEY=a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6
   ```

### Step 4: Restart Server
```bash
cd server
npm run dev
```

## 🎯 What This Adds

### Real Weather Integration
- **Live Temperature**: Affects solar panel efficiency
- **Cloud Cover**: Reduces solar generation realistically  
- **Wind Speed**: Impacts wind turbine output
- **Humidity**: Environmental factor display

### Enhanced Forecasting
- **7-day Predictions**: Based on real weather forecasts
- **Solar Efficiency**: Calculated from actual cloud cover
- **Wind Power**: Derived from real wind speed data

### Visual Indicators
- **Weather Cards**: Show current conditions
- **Data Source Badge**: "Weather-Enhanced" vs "Simulated"
- **Real-time Updates**: Every 30 seconds with live weather

## 🔄 Fallback System

If no API key is configured:
- ✅ App still works perfectly
- ✅ Uses realistic simulated data
- ✅ No errors or crashes
- ⚠️ Shows "Simulated" data source

## 🌍 Supported Locations

The system fetches weather for major cities in each state:
- **Maharashtra**: Mumbai
- **Gujarat**: Ahmedabad  
- **Rajasthan**: Jaipur
- **Tamil Nadu**: Chennai
- **Karnataka**: Bangalore
- **Andhra Pradesh**: Hyderabad

## 📊 Impact on Renewable Calculations

### Solar Generation Formula:
```javascript
solarOutput = baseCapacity × timeOfDay × cloudReduction × temperatureBoost
```

### Wind Generation Formula:
```javascript
windOutput = baseCapacity × (realWindSpeed / 10)
```

This makes your project demonstrate **real external API integration** while maintaining reliability! 🚀