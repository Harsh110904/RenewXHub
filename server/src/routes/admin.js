import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import User from '../models/User.js';
import ErrorResponse from '../utils/errorResponse.js';
import asyncHandler from '../middleware/async.js';
import advancedResults from '../middleware/advancedResults.js';

const router = Router();

// @desc    Get all users (Admin only)
// @route   GET /api/admin/users
// @access  Private/Admin
router.get('/users', 
  protect,
  authorize('admin'),
  advancedResults(User, ''),
  asyncHandler(async (req, res, next) => {
    res.status(200).json(res.advancedResults);
  })
);

// @desc    Get single user (Admin only)
// @route   GET /api/admin/users/:id
// @access  Private/Admin
router.get('/users/:id',
  protect,
  authorize('admin'),
  asyncHandler(async (req, res, next) => {
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return next(
        new ErrorResponse(`User not found with id of ${req.params.id}`, 404)
      );
    }
    
    res.status(200).json({
      success: true,
      data: user
    });
  })
);

// @desc    Create user (Admin only)
// @route   POST /api/admin/users
// @access  Private/Admin
router.post('/users',
  protect,
  authorize('admin'),
  asyncHandler(async (req, res, next) => {
    const user = await User.create(req.body);
    
    res.status(201).json({
      success: true,
      data: user
    });
  })
);

// @desc    Update user (Admin only)
// @route   PUT /api/admin/users/:id
// @access  Private/Admin
router.put('/users/:id',
  protect,
  authorize('admin'),
  asyncHandler(async (req, res, next) => {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    
    if (!user) {
      return next(
        new ErrorResponse(`User not found with id of ${req.params.id}`, 404)
      );
    }
    
    res.status(200).json({
      success: true,
      data: user
    });
  })
);

// @desc    Delete user (Admin only)
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
router.delete('/users/:id',
  protect,
  authorize('admin'),
  asyncHandler(async (req, res, next) => {
    const user = await User.findByIdAndDelete(req.params.id);
    
    if (!user) {
      return next(
        new ErrorResponse(`User not found with id of ${req.params.id}`, 404)
      );
    }
    
    res.status(200).json({
      success: true,
      data: {}
    });
  })
);

// @desc    Get system stats (Admin only)
// @route   GET /api/admin/stats
// @access  Private/Admin
router.get('/stats',
  protect,
  authorize('admin'),
  asyncHandler(async (req, res, next) => {
    const stats = await User.aggregate([
      {
        $group: {
          _id: '$role',
          count: { $sum: 1 },
          avgCarbonFootprint: { $avg: { $arrayElemAt: ['$carbonFootprint.value', -1] } }
        }
      },
      {
        $sort: { _id: 1 }
      }
    ]);
    
    res.status(200).json({
      success: true,
      data: stats
    });
  })
);

export default router;
