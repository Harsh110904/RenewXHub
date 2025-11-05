# RenewXHub - Complete Code Documentation

## 🚀 Project Overview
RenewXHub is a comprehensive MERN stack application for carbon footprint tracking and renewable energy monitoring in India.

**Tech Stack:** JavaScript, React 18, Node.js, Express.js, MongoDB, Tailwind CSS, JWT Authentication

---

## 🗄️ Backend Code

### Database Models

#### User Model (`server/src/models/User.js`)
```javascript
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a name'],
    trim: true,
    maxlength: [50, 'Name cannot be more than 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Please add an email'],
    unique: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please add a valid email']
  },
  password: {
    type: String,
    required: [true, 'Please add a password'],
    minlength: 6,
    select: false
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
  },
  profile: {
    location: {
      city: String,
      state: String,
      country: { type: String, default: 'India' }
    },
    preferences: {
      primaryVehicle: {
        type: String,
        enum: ['petrol', 'diesel', 'ev', 'hybrid', 'none'],
        default: 'petrol'
      },
      householdSize: { type: Number, default: 4 },
      electricitySource: {
        type: String,
        enum: ['grid', 'solar', 'hybrid'],
        default: 'grid'
      }
    }
  },
  carbonHistory: [{
    date: { type: Date, default: Date.now },
    totalEmissions: Number,
    breakdown: {
      transport: Number,
      electricity: Number,
      cooking: Number,
      other: Number
    },
    mitigationActions: [String]
  }],
  achievements: [{
    type: String,
    unlockedAt: { type: Date, default: Date.now },
    description: String
  }],
  isActive: { type: Boolean, default: true },
  lastLogin: Date
}, { timestamps: true });

// Encrypt password using bcrypt
UserSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    next();
  }
  const salt = await bcrypt.genSalt(parseInt(process.env.BCRYPT_ROUNDS) || 10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Sign JWT and return
UserSchema.methods.getSignedJwtToken = function() {
  return jwt.sign({ id: this._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '30d'
  });
};

// Match user entered password to hashed password in database
UserSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

export default mongoose.model('User', UserSchema);
```

#### Carbon Entry Model (`server/src/models/CarbonEntry.js`)
```javascript
import mongoose from 'mongoose';

const CarbonEntrySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: { type: Date, default: Date.now },
  transport: {
    vehicleType: {
      type: String,
      enum: ['petrol', 'diesel', 'ev', 'hybrid', 'public', 'none'],
      required: true
    },
    distance: { type: Number, required: true, min: 0 },
    emissions: { type: Number, required: true }
  },
  electricity: {
    usage: { type: Number, required: true, min: 0 },
    source: {
      type: String,
      enum: ['grid', 'solar', 'hybrid'],
      default: 'grid'
    },
    emissions: { type: Number, required: true }
  },
  cooking: {
    fuelType: {
      type: String,
      enum: ['lpg', 'electric', 'biomass', 'solar'],
      required: true
    },
    usage: { type: Number, required: true, min: 0 },
    emissions: { type: Number, required: true }
  },
  totalEmissions: { type: Number, required: true },
  mitigationSuggestions: [String],
  location: {
    city: String,
    state: String,
    coordinates: { lat: Number, lng: Number }
  }
}, { timestamps: true });

export default mongoose.model('CarbonEntry', CarbonEntrySchema);
```

### API Routes

#### Authentication Routes (`server/src/routes/auth.js`)
```javascript
import { Router } from 'express';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import User from '../models/User.js';
import asyncHandler from '../middleware/async.js';

const router = Router();

// Register user
router.post('/register', asyncHandler(async (req, res, next) => {
  const { name, email, password, location, preferences } = req.body;

  try {
    if (mongoose.connection.readyState === 1) {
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
        name, email, password,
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
        }
      });
    }
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
}));

// Login user
router.post('/login', asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Please provide an email and password'
    });
  }

  try {
    if (mongoose.connection.readyState === 1) {
      const user = await User.findOne({ email }).select('+password');

      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Invalid credentials'
        });
      }

      const isMatch = await user.matchPassword(password);

      if (!isMatch) {
        return res.status(401).json({
          success: false,
          message: 'Invalid credentials'
        });
      }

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
        }
      });
    }
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
}));

export default router;
```

#### Carbon Calculator Service (`server/src/services/carbonCalculator.js`)
```javascript
// India-specific emission factors
export const EMISSION_FACTORS = {
  transport: {
    petrol: 0.2392,      // kg CO₂ per km
    diesel: 0.2677,      // kg CO₂ per km
    ev: 0.0462,          // kg CO₂ per km (India grid factor)
    hybrid: 0.1196,     // kg CO₂ per km
    public: 0.0891,     // kg CO₂ per km
    none: 0
  },
  electricity: {
    grid: 0.82,          // kg CO₂ per kWh (India average)
    solar: 0.041,        // kg CO₂ per kWh
    hybrid: 0.43         // kg CO₂ per kWh (50% solar mix)
  },
  cooking: {
    lpg: 2.98,           // kg CO₂ per kg LPG
    electric: 0.82,      // kg CO₂ per kWh
    biomass: 0.015,      // kg CO₂ per kg (sustainable)
    solar: 0.041         // kg CO₂ per kWh
  }
};

export const calculateCarbonFootprint = (data) => {
  const { transport, electricity, cooking } = data;
  
  // Calculate emissions for each category
  const transportEmissions = transport.distance * 
    EMISSION_FACTORS.transport[transport.vehicleType];
  
  const electricityEmissions = electricity.usage * 
    EMISSION_FACTORS.electricity[electricity.source];
  
  const cookingEmissions = cooking.usage * 
    EMISSION_FACTORS.cooking[cooking.fuelType];
  
  const totalEmissions = transportEmissions + electricityEmissions + cookingEmissions;
  
  return {
    transport: { ...transport, emissions: transportEmissions },
    electricity: { ...electricity, emissions: electricityEmissions },
    cooking: { ...cooking, emissions: cookingEmissions },
    totalEmissions,
    mitigationSuggestions: generateMitigationSuggestions(data, totalEmissions)
  };
};

export const generateMitigationSuggestions = (data, totalEmissions) => {
  const suggestions = [];
  
  // Transport suggestions
  if (data.transport.vehicleType === 'petrol' || data.transport.vehicleType === 'diesel') {
    if (data.transport.distance > 20) {
      suggestions.push('Consider using public transport for longer distances to reduce emissions by up to 45%');
    }
    suggestions.push('Switch to an electric vehicle to reduce transport emissions by 80%');
  }
  
  // Electricity suggestions
  if (data.electricity.source === 'grid') {
    suggestions.push('Install solar panels to reduce electricity emissions by 95%');
    suggestions.push('Use energy-efficient LED bulbs and appliances');
  }
  
  // Cooking suggestions
  if (data.cooking.fuelType === 'lpg') {
    suggestions.push('Consider switching to an electric induction cooktop with solar power');
  }
  
  return suggestions;
};
```

### Server Configuration (`server/src/index.js`)
```javascript
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import mongoSanitize from 'express-mongo-sanitize';
import xss from 'xss-clean';

// Import routes
import authRoutes from './routes/auth.js';
import carbonRoutes from './routes/carbon.js';
import renewableRoutes from './routes/renewables.js';

// Import middleware
import errorHandler from './middleware/error.js';
import { connectDBIfConfigured } from './config/db.js';

// Load env vars
dotenv.config();

// Initialize express
const app = express();

// Set security headers
app.use(helmet());

// Enable CORS
app.use(cors());

// Body parser
app.use(express.json({ limit: '10kb' }));

// Data sanitization against NoSQL query injection
app.use(mongoSanitize());

// Data sanitization against XSS
app.use(xss());

// Rate limiting
const limiter = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutes
  max: 500, // limit each IP to 500 requests per windowMs
  message: {
    success: false,
    message: 'Too many requests, please try again later'
  }
});
app.use('/api', limiter);

// Mount routers
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/carbon', carbonRoutes);
app.use('/api/v1/renewables', renewableRoutes);

// Error handling middleware
app.use(errorHandler);

const PORT = process.env.PORT || 8000;

// Connect to database and start server
connectDBIfConfigured().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});
```

---

## ⚛️ Frontend Code

### Main App Component (`client/src/App.jsx`)
```jsx
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import Calculator from './pages/Calculator';
import Profile from './pages/Profile';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/AdminDashboard';
import './index.css';

function App() {
  return (
    <AuthProvider>
      <div className="App min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 dark:from-gray-900 dark:to-blue-950 transition-colors duration-300">
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/calculator" element={<Calculator />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/admin" element={<AdminDashboard />} />
        </Routes>
      </div>
    </AuthProvider>
  );
}

export default App;
```

### Authentication Context (`client/src/context/AuthContext.jsx`)
```jsx
import { createContext, useContext, useReducer, useEffect } from 'react';

const AuthContext = createContext();

const initialState = {
    user: null,
    token: localStorage.getItem('token'),
    isAuthenticated: false,
    loading: true,
    error: null
};

const authReducer = (state, action) => {
    switch (action.type) {
        case 'LOGIN_SUCCESS':
        case 'REGISTER_SUCCESS':
            localStorage.setItem('token', action.payload.token);
            localStorage.setItem('user', JSON.stringify(action.payload.user));
            return {
                ...state,
                token: action.payload.token,
                user: action.payload.user,
                isAuthenticated: true,
                loading: false,
                error: null
            };
        case 'LOGIN_FAIL':
        case 'REGISTER_FAIL':
        case 'LOGOUT':
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            return {
                ...state,
                token: null,
                user: null,
                isAuthenticated: false,
                loading: false,
                error: action.payload
            };
        case 'CLEAR_ERRORS':
            return { ...state, error: null };
        case 'SET_LOADING':
            return { ...state, loading: action.payload };
        default:
            return state;
    }
};

export const AuthProvider = ({ children }) => {
    const [state, dispatch] = useReducer(authReducer, initialState);

    // Login user
    const login = async (formData) => {
        dispatch({ type: 'SET_LOADING', payload: true });

        try {
            const res = await fetch('/api/v1/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
            
            const data = await res.json();

            if (data.success) {
                dispatch({
                    type: 'LOGIN_SUCCESS',
                    payload: { token: data.token, user: data.user }
                });
                setTimeout(() => {
                    window.location.href = '/dashboard';
                }, 100);
            } else {
                dispatch({
                    type: 'LOGIN_FAIL',
                    payload: data.message
                });
            }
        } catch (err) {
            dispatch({
                type: 'LOGIN_FAIL',
                payload: 'Login failed - please check your connection'
            });
        }
    };

    // Register user
    const register = async (formData) => {
        dispatch({ type: 'SET_LOADING', payload: true });

        try {
            const res = await fetch('/api/v1/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            const data = await res.json();

            if (data.success) {
                dispatch({
                    type: 'REGISTER_SUCCESS',
                    payload: data
                });
                setTimeout(() => {
                    window.location.href = '/dashboard';
                }, 100);
            } else {
                dispatch({
                    type: 'REGISTER_FAIL',
                    payload: data.message
                });
            }
        } catch (err) {
            dispatch({
                type: 'REGISTER_FAIL',
                payload: 'Registration failed'
            });
        }
    };

    const logout = () => {
        dispatch({ type: 'LOGOUT' });
    };

    const clearErrors = () => {
        dispatch({ type: 'CLEAR_ERRORS' });
    };

    useEffect(() => {
        const token = localStorage.getItem('token');
        const storedUser = localStorage.getItem('user');
        
        if (token && storedUser) {
            try {
                const user = JSON.parse(storedUser);
                dispatch({
                    type: 'LOGIN_SUCCESS',
                    payload: { token, user }
                });
            } catch (error) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                dispatch({ type: 'SET_LOADING', payload: false });
            }
        } else {
            dispatch({ type: 'SET_LOADING', payload: false });
        }
    }, []);

    return (
        <AuthContext.Provider
            value={{
                ...state,
                register,
                login,
                logout,
                clearErrors
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
```

### Carbon Calculator Component (`client/src/pages/Calculator.jsx`)
```jsx
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import Card from '../components/ui/Card';
import ProgressBar from '../components/ui/ProgressBar';

export default function Calculator() {
  const { user, isAuthenticated } = useAuth();
  const [formData, setFormData] = useState({
    transport: { vehicleType: 'petrol', distance: 0 },
    electricity: { usage: 0, source: 'grid' },
    cooking: { fuelType: 'lpg', usage: 0 }
  });
  
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleInputChange = (category, field, value) => {
    setFormData(prev => ({
      ...prev,
      [category]: { ...prev[category], [field]: value }
    }));
  };

  const calculateEmissions = async () => {
    setLoading(true);
    
    try {
      const response = await fetch('/api/v1/carbon/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      
      const data = await response.json();
      
      if (data.success) {
        setResults(data.data);
      }
    } catch (error) {
      console.error('Error calculating emissions:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveEntry = async () => {
    if (!results || !isAuthenticated) return;
    
    try {
      const response = await fetch('/api/v1/carbon/save', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.token}`
        },
        body: JSON.stringify(results)
      });
      
      const data = await response.json();
      
      if (data.success) {
        alert('Carbon entry saved successfully!');
      }
    } catch (error) {
      console.error('Error saving entry:', error);
    }
  };

  return (
    <div className="pt-20 px-4 pb-8 max-w-6xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary-600 to-teal-600 bg-clip-text text-transparent mb-4">
            Carbon Footprint Calculator
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-300">
            Calculate your daily carbon emissions with India-specific factors
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Input Form */}
          <div className="space-y-6">
            {/* Transport Section */}
            <Card title="🚗 Transportation" className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    Vehicle Type
                  </label>
                  <select
                    value={formData.transport.vehicleType}
                    onChange={(e) => handleInputChange('transport', 'vehicleType', e.target.value)}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800"
                  >
                    <option value="petrol">Petrol Car</option>
                    <option value="diesel">Diesel Car</option>
                    <option value="ev">Electric Vehicle</option>
                    <option value="hybrid">Hybrid Car</option>
                    <option value="public">Public Transport</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    Distance (km/day)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    value={formData.transport.distance}
                    onChange={(e) => handleInputChange('transport', 'distance', parseFloat(e.target.value) || 0)}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800"
                    placeholder="Enter daily distance"
                  />
                </div>
              </div>
            </Card>

            {/* Similar sections for Electricity and Cooking */}
            
            <button
              onClick={calculateEmissions}
              disabled={loading}
              className="w-full py-3 px-6 bg-gradient-to-r from-primary-500 to-teal-500 text-white font-semibold rounded-lg hover:from-primary-600 hover:to-teal-600 transition-all duration-200 disabled:opacity-50"
            >
              {loading ? 'Calculating...' : 'Calculate Carbon Footprint'}
            </button>
          </div>

          {/* Results Section */}
          <div className="space-y-6">
            {results && (
              <Card title="📊 Your Carbon Footprint" className="p-6">
                <div className="space-y-4">
                  <div className="text-center">
                    <div className="text-4xl font-bold text-primary-600 dark:text-primary-400">
                      {results.totalEmissions.toFixed(2)}
                    </div>
                    <div className="text-sm text-slate-500 dark:text-slate-400">
                      kg CO₂ per day
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-slate-600 dark:text-slate-300">Transport</span>
                      <span className="font-semibold">{results.transport.emissions.toFixed(2)} kg</span>
                    </div>
                    <ProgressBar 
                      value={results.transport.emissions} 
                      max={results.totalEmissions} 
                      color="blue" 
                    />
                  </div>
                  
                  {isAuthenticated && (
                    <button
                      onClick={saveEntry}
                      className="w-full py-2 px-4 bg-green-500 text-white font-semibold rounded-lg hover:bg-green-600 transition-colors duration-200"
                    >
                      Save Entry
                    </button>
                  )}
                </div>
              </Card>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
```

### Dashboard Component (`client/src/pages/Dashboard.jsx`)
```jsx
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/ui/StatCard';
import EnergyProductionChart from '../components/charts/EnergyProductionChart';
import EnergyMixChart from '../components/charts/EnergyMixChart';

export default function Dashboard() {
  const { user, isAuthenticated } = useAuth();
  const [renewableData, setRenewableData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedState, setSelectedState] = useState('Maharashtra');

  const fetchRenewableData = async () => {
    try {
      const response = await fetch(`/api/v1/renewables/live?state=${selectedState}`);
      const data = await response.json();
      if (data.success) {
        setRenewableData(data.data);
      }
    } catch (error) {
      console.error('Error fetching renewable data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRenewableData();
  }, [selectedState]);

  if (loading) {
    return (
      <div className="pt-20 px-4 pb-8 max-w-7xl mx-auto">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-20 px-4 pb-8 max-w-7xl mx-auto">
      <motion.div 
        className="mb-8"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
          <div className="flex-1">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold bg-gradient-to-r from-primary-600 to-teal-600 bg-clip-text text-transparent mb-2">
              Renewable Energy Dashboard
            </h1>
            
            {/* Welcome Message */}
            {isAuthenticated && user && (
              <motion.div 
                className="mb-4 p-4 rounded-2xl bg-gradient-to-r from-primary-50 to-teal-50 dark:from-primary-900/20 dark:to-teal-900/20 border border-primary-200/50 dark:border-primary-700/30"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 }}
              >
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-r from-primary-500 to-teal-500 flex items-center justify-center text-white font-bold">
                    {user.name?.charAt(0)?.toUpperCase() || '👤'}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                      Welcome back, {user.name?.split(' ')[0] || 'User'}! 👋
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Ready to track your environmental impact today?
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
            
            <p className="text-lg text-slate-600 dark:text-slate-300 mb-4">
              Track real-time renewable energy production and carbon impact across India
            </p>
          </div>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Solar Generation"
          value={renewableData?.solar?.generation || 0}
          unit="MW"
          icon="☀️"
          trend="+12%"
          color="yellow"
        />
        <StatCard
          title="Wind Generation"
          value={renewableData?.wind?.generation || 0}
          unit="MW"
          icon="💨"
          trend="+8%"
          color="blue"
        />
        <StatCard
          title="Total Renewable"
          value={renewableData?.totalGeneration || 0}
          unit="MW"
          icon="⚡"
          trend="+15%"
          color="green"
        />
        <StatCard
          title="Carbon Offset"
          value={renewableData?.carbonOffset || 0}
          unit="tons CO₂"
          icon="🌱"
          trend="+20%"
          color="emerald"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <EnergyProductionChart data={renewableData} />
        <EnergyMixChart data={renewableData} />
      </div>
    </div>
  );
}
```

---

## 🎨 UI Components

### Reusable Card Component (`client/src/components/ui/Card.jsx`)
```jsx
import { motion } from 'framer-motion';

const Card = ({ 
  children, 
  title, 
  className = '', 
  animate = true,
  delay = 0 
}) => {
  const cardContent = (
    <div className={`glass-card p-6 rounded-2xl shadow-xl ${className}`}>
      {title && (
        <h3 className="text-lg font-semibold text-slate-800 dark:text-white mb-4">
          {title}
        </h3>
      )}
      {children}
    </div>
  );

  if (animate) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay }}
      >
        {cardContent}
      </motion.div>
    );
  }

  return cardContent;
};

export default Card;
```

### StatCard Component (`client/src/components/ui/StatCard.jsx`)
```jsx
import { motion } from 'framer-motion';

const StatCard = ({ 
  title, 
  value, 
  unit, 
  icon, 
  trend, 
  color = 'blue',
  delay = 0 
}) => {
  const colorClasses = {
    blue: 'from-blue-500 to-blue-600',
    green: 'from-green-500 to-green-600',
    yellow: 'from-yellow-500 to-yellow-600',
    emerald: 'from-emerald-500 to-emerald-600'
  };

  return (
    <motion.div
      className="glass-card p-6 rounded-2xl shadow-xl"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, delay }}
      whileHover={{ scale: 1.02 }}
    >
      <div className="flex items-center justify-between mb-4">
        <div className={`w-12 h-12 rounded-xl bg-gradient-to-r ${colorClasses[color]} flex items-center justify-center text-2xl shadow-lg`}>
          {icon}
        </div>
        {trend && (
          <span className="text-sm font-medium text-green-600 dark:text-green-400">
            {trend}
          </span>
        )}
      </div>
      
      <div className="space-y-1">
        <h3 className="text-sm font-medium text-slate-500 dark:text-slate-400">
          {title}
        </h3>
        <div className="flex items-baseline space-x-2">
          <span className="text-2xl font-bold text-slate-800 dark:text-white">
            {typeof value === 'number' ? value.toLocaleString() : value}
          </span>
          {unit && (
            <span className="text-sm text-slate-500 dark:text-slate-400">
              {unit}
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default StatCard;
```

---

## 🔒 Security & Middleware

### Authentication Middleware (`server/src/middleware/auth.js`)
```javascript
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Protect routes
export const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized to access this route'
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id);

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'No user found with this token'
      });
    }

    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized to access this route'
    });
  }
};

// Grant access to specific roles
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `User role ${req.user.role} is not authorized to access this route`
      });
    }
    next();
  };
};
```

---

## 📊 Data Visualization

### Energy Production Chart (`client/src/components/charts/EnergyProductionChart.jsx`)
```jsx
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import Card from '../ui/Card';

export default function EnergyProductionChart({ data }) {
  const chartData = [
    { name: 'Solar', value: data?.solar?.generation || 0, color: '#f59e0b' },
    { name: 'Wind', value: data?.wind?.generation || 0, color: '#06b6d4' },
    { name: 'Hydro', value: data?.hydro?.generation || 0, color: '#3b82f6' }
  ];

  return (
    <Card title="⚡ Energy Production by Source" animate={true} delay={0.4}>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis 
            dataKey="name" 
            stroke="#64748b"
            fontSize={12}
          />
          <YAxis 
            stroke="#64748b"
            fontSize={12}
          />
          <Tooltip 
            contentStyle={{
              backgroundColor: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '8px'
            }}
          />
          <Bar 
            dataKey="value" 
            fill="#3b82f6"
            radius={[4, 4, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
}
```

---

This documentation contains all the main code components of your RenewXHub project, including backend models, API routes, frontend components, authentication system, and data visualization charts. The code demonstrates a complete MERN stack implementation with modern security practices and responsive design.