import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { CarbonCalculator } from '../services/carbonCalculator.js';
import CarbonEntry from '../models/CarbonEntry.js';
import User from '../models/User.js';
import ErrorResponse from '../utils/errorResponse.js';
import asyncHandler from '../middleware/async.js';

const router = Router();

// @desc    Calculate carbon footprint
// @route   POST /api/v1/carbon/calculate
// @access  Public
router.post('/calculate', asyncHandler(async (req, res) => {
  console.log('Carbon calculation request received:', req.body);
  
  const { transport, electricity, cooking, appliances, userProfile } = req.body;
  
  try {
    const carbonData = CarbonCalculator.calculateComprehensiveFootprint({
      transport,
      electricity,
      cooking,
      appliances,
      userProfile
    });
    
    console.log('Carbon calculation result:', carbonData);
    
    res.status(200).json({
      success: true,
      data: carbonData
    });
  } catch (error) {
    console.error('Carbon calculation error:', error);
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
}));

// @desc    Save carbon entry for logged-in user
// @route   POST /api/v1/carbon/save
// @access  Private
router.post('/save', protect, asyncHandler(async (req, res) => {
  const { transport, electricity, cooking, other, location } = req.body;
  
  // Calculate emissions for each category
  const carbonData = CarbonCalculator.calculateComprehensiveFootprint({
    transport,
    electricity,
    cooking,
    userProfile: req.user.profile
  });
  
  // Create carbon entry
  const carbonEntry = await CarbonEntry.create({
    user: req.user.id,
    transport: {
      ...transport,
      emissions: carbonData.transport?.emissions || 0
    },
    electricity: {
      ...electricity,
      emissions: carbonData.electricity?.emissions || 0
    },
    cooking: {
      ...cooking,
      emissions: carbonData.cooking?.emissions || 0
    },
    other: other || { emissions: 0 },
    totalEmissions: carbonData.totalEmissions,
    mitigationSuggestions: carbonData.mitigationSuggestions,
    location
  });
  
  // Update user's carbon history
  await User.findByIdAndUpdate(req.user.id, {
    $push: {
      carbonHistory: {
        date: new Date(),
        totalEmissions: carbonData.totalEmissions,
        breakdown: carbonData.breakdown,
        mitigationActions: []
      }
    }
  });
  
  res.status(201).json({
    success: true,
    data: carbonEntry
  });
}));

// @desc    Get carbon history for user
// @route   GET /api/v1/carbon/history
// @access  Private
router.get('/history', protect, asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, startDate, endDate } = req.query;
  
  const query = { user: req.user.id };
  
  if (startDate || endDate) {
    query.date = {};
    if (startDate) query.date.$gte = new Date(startDate);
    if (endDate) query.date.$lte = new Date(endDate);
  }
  
  const carbonEntries = await CarbonEntry.find(query)
    .sort({ date: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);
  
  const total = await CarbonEntry.countDocuments(query);
  
  res.status(200).json({
    success: true,
    count: carbonEntries.length,
    total,
    data: carbonEntries
  });
}));

// @desc    Get carbon statistics for user
// @route   GET /api/v1/carbon/stats
// @access  Private
router.get('/stats', protect, asyncHandler(async (req, res) => {
  const { period = 'month' } = req.query;
  
  let startDate;
  const now = new Date();
  
  switch (period) {
    case 'week':
      startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      break;
    case 'month':
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      break;
    case 'year':
      startDate = new Date(now.getFullYear(), 0, 1);
      break;
    default:
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
  }
  
  const stats = await CarbonEntry.aggregate([
    {
      $match: {
        user: req.user._id,
        date: { $gte: startDate }
      }
    },
    {
      $group: {
        _id: null,
        totalEmissions: { $sum: '$totalEmissions' },
        avgEmissions: { $avg: '$totalEmissions' },
        transportEmissions: { $sum: '$transport.emissions' },
        electricityEmissions: { $sum: '$electricity.emissions' },
        cookingEmissions: { $sum: '$cooking.emissions' },
        count: { $sum: 1 }
      }
    }
  ]);
  
  const dailyTrend = await CarbonEntry.aggregate([
    {
      $match: {
        user: req.user._id,
        date: { $gte: startDate }
      }
    },
    {
      $group: {
        _id: {
          $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
        },
        emissions: { $sum: '$totalEmissions' }
      }
    },
    { $sort: { '_id': 1 } }
  ]);
  
  res.status(200).json({
    success: true,
    data: {
      summary: stats[0] || {
        totalEmissions: 0,
        avgEmissions: 0,
        transportEmissions: 0,
        electricityEmissions: 0,
        cookingEmissions: 0,
        count: 0
      },
      dailyTrend,
      period
    }
  });
}));

// @desc    Get emission factors and reference data
// @route   GET /api/v1/carbon/factors
// @access  Public
router.get('/factors', (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      transport: {
        petrol: { factor: 0.2392, unit: 'kg CO2/km', description: 'Average petrol car in India' },
        diesel: { factor: 0.2677, unit: 'kg CO2/km', description: 'Average diesel car in India' },
        ev: { factor: 0.0855, unit: 'kg CO2/km', description: 'Electric vehicle (India grid mix)' },
        hybrid: { factor: 0.1596, unit: 'kg CO2/km', description: 'Hybrid vehicle' },
        public: { factor: 0.0411, unit: 'kg CO2/km', description: 'Public transport' }
      },
      electricity: {
        grid: { factor: 0.82, unit: 'kg CO2/kWh', description: 'India average grid mix' },
        coal: { factor: 0.96, unit: 'kg CO2/kWh', description: 'Coal-based electricity' },
        solar: { factor: 0.041, unit: 'kg CO2/kWh', description: 'Solar PV' },
        hydro: { factor: 0.024, unit: 'kg CO2/kWh', description: 'Hydroelectric' },
        wind: { factor: 0.011, unit: 'kg CO2/kWh', description: 'Wind power' }
      },
      cooking: {
        lpg: { factor: 2.98, unit: 'kg CO2/kg', description: 'LPG cooking gas' },
        electric: { factor: 0.82, unit: 'kg CO2/kWh', description: 'Electric cooking (grid)' }
      }
    }
  });
});

export default router;
