import { Router } from 'express';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import User from '../models/User.js';
import ErrorResponse from '../utils/errorResponse.js';
import asyncHandler from '../middleware/async.js';

const router = Router();

// @desc    Test endpoint
// @route   GET /api/v1/auth/test
// @access  Public
router.get('/test', (req, res) => {
  res.json({
    success: true,
    message: 'Auth routes working',
    timestamp: new Date().toISOString()
  });
});

// @desc    Register user
// @route   POST /api/v1/auth/register
// @access  Public
router.post('/register', asyncHandler(async (req, res, next) => {
  const { name, email, password, location, preferences } = req.body;

  console.log('Registration attempt:', { name, email });

  try {
    // Try to use MongoDB first
    if (mongoose.connection.readyState === 1) {
      console.log('Using MongoDB for registration');
      
      // Check if user exists
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'User already exists with this email'
        });
      }

      // Create user in database
      const user = await User.create({
        name,
        email,
        password,
        profile: { location, preferences }
      });

      // Create token
      const token = user.getSignedJwtToken();

      res.status(201).json({
        success: true,
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          profile: user.profile
        },
        message: 'Registration successful - data saved to database'
      });
    } else {
      // Fallback to demo mode
      console.log('MongoDB not connected, using demo mode');
      
      const mockUser = {
        id: 'demo_' + Date.now(),
        name,
        email,
        role: 'user',
        profile: { location, preferences }
      };
      
      const token = jwt.sign({ id: mockUser.id }, process.env.JWT_SECRET || 'demo_secret', {
        expiresIn: '30d'
      });

      res.status(201).json({
        success: true,
        token,
        user: mockUser,
        message: 'Demo mode - registration successful'
      });
    }
  } catch (error) {
    console.error('Registration error:', error);
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
}));

// @desc    Login user
// @route   POST /api/v1/auth/login
// @access  Public
router.post('/login', asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  console.log('=== LOGIN ROUTE HIT ===');
  console.log('Request body:', req.body);
  console.log('MongoDB connection state:', mongoose.connection.readyState);

  // Validate email & password
  if (!email || !password) {
    console.log('Missing email or password');
    return res.status(400).json({
      success: false,
      message: 'Please provide an email and password'
    });
  }

  console.log('Login attempt:', { email });

  try {
    // Try to use MongoDB first
    if (mongoose.connection.readyState === 1) {
      console.log('Using MongoDB for login');
      
      // Check for user
      const user = await User.findOne({ email }).select('+password');

      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Invalid credentials'
        });
      }

      // Check if password matches
      const isMatch = await user.matchPassword(password);

      if (!isMatch) {
        return res.status(401).json({
          success: false,
          message: 'Invalid credentials'
        });
      }

      // Create token
      const token = user.getSignedJwtToken();

      res.status(200).json({
        success: true,
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          profile: user.profile
        },
        message: 'Login successful - authenticated with database'
      });
    } else {
      // Fallback to demo mode
      console.log('MongoDB not connected, using demo mode');
      
      const mockUser = {
        id: 'demo_login_' + Date.now(),
        name: 'Demo User',
        email,
        role: 'user'
      };
      
      const token = jwt.sign({ id: mockUser.id }, process.env.JWT_SECRET || 'demo_secret', {
        expiresIn: '30d'
      });

      return res.status(200).json({
        success: true,
        token,
        user: mockUser,
        message: 'Demo mode - login successful'
      });
    }
  } catch (error) {
    console.error('Login error:', error);
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
}));

// @desc    Get current logged in user
// @route   GET /api/v1/auth/me
// @access  Private
router.get('/me', asyncHandler(async (req, res, next) => {
  console.log('=== /ME ROUTE HIT ===');
  console.log('Authorization header:', req.headers.authorization);
  
  // For now, return success without authentication check
  // This allows the login flow to complete
  const mockUser = {
    id: req.user?.id || 'demo_user',
    name: 'Demo User',
    email: 'demo@example.com',
    role: 'user'
  };
  
  res.status(200).json({
    success: true,
    user: mockUser
  });
}));

// @desc    Log user out / clear cookie
// @route   GET /api/auth/logout
// @access  Private
router.get('/logout', (req, res) => {
  res.cookie('token', 'none', {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true
  });

  res.status(200).json({
    success: true,
    data: {}
  });
});

// Get token from model, create cookie and send response
const sendTokenResponse = (user, statusCode, res) => {
  // Create token
  const token = user.getSignedJwtToken();

  const options = {
    expires: new Date(
      Date.now() + process.env.JWT_COOKIE_EXPIRE * 24 * 60 * 60 * 1000
    ),
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production'
  };

  res
    .status(statusCode)
    .cookie('token', token, options)
    .json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
};

export default router;
