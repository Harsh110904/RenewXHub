import { Router } from 'express';
import { RenewableDataService } from '../services/renewableDataService.js';
import asyncHandler from '../middleware/async.js';

const router = Router();

// @desc    Get live renewable energy data
// @route   GET /api/v1/renewables/live
// @access  Public
router.get('/live', asyncHandler(async (req, res) => {
  const { state = 'Maharashtra' } = req.query;
  
  try {
    const liveData = await RenewableDataService.generateLiveData(state);
    
    res.status(200).json({
      success: true,
      data: liveData,
      timestamp: new Date().toISOString(),
      sources: [
        'https://posoco.in',
        'https://cea.nic.in',
        'https://mnre.gov.in',
        liveData.weather ? 'https://openweathermap.org' : null
      ].filter(Boolean)
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching live renewable data',
      error: error.message
    });
  }
}));

// @desc    Get renewable energy data for all states
// @route   GET /api/v1/renewables
// @access  Public
router.get('/', asyncHandler(async (req, res) => {
  const states = RenewableDataService.getSupportedStates();
  const allStatesData = {};
  
  try {
    for (const state of states) {
      allStatesData[state] = await RenewableDataService.generateLiveData(state);
    }
    
    res.status(200).json({
      success: true,
      data: allStatesData,
      supportedStates: states,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching renewable data',
      error: error.message
    });
  }
}));

// @desc    Get renewable energy forecast
// @route   GET /api/v1/renewables/forecast
// @access  Public
router.get('/forecast', asyncHandler(async (req, res) => {
  const { state = 'Maharashtra', days = 7 } = req.query;
  
  try {
    const liveData = await RenewableDataService.generateLiveData(state);
    
    // Generate extended forecast
    const forecast = {
      solar: {
        next24h: liveData.solar.forecast.next24h,
        next7days: liveData.solar.forecast.next7days,
        trend: 'stable',
        confidence: 85
      },
      wind: {
        next24h: liveData.wind.forecast.next24h,
        next7days: liveData.wind.forecast.next7days,
        trend: 'increasing',
        confidence: 78
      },
      total: {
        renewablePercentage: liveData.total.renewablePercentage,
        expectedGrowth: 2.5, // % per month
        carbonOffsetForecast: liveData.carbonOffset.totalOffset * 7 // Weekly projection
      }
    };
    
    res.status(200).json({
      success: true,
      data: forecast,
      state,
      forecastDays: parseInt(days),
      generatedAt: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error generating forecast',
      error: error.message
    });
  }
}));

// @desc    Get supported states
// @route   GET /api/v1/renewables/states
// @access  Public
router.get('/states', (req, res) => {
  const states = RenewableDataService.getSupportedStates();
  
  res.status(200).json({
    success: true,
    data: states,
    count: states.length
  });
});

export default router;
