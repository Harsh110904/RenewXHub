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
    match: [
      /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
      'Please add a valid email'
    ]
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
    totalEmissions: Number, // kg CO2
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
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: Date,
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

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

// Calculate total carbon footprint for current month
UserSchema.methods.getCurrentMonthEmissions = function() {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  
  const monthlyEntries = this.carbonHistory.filter(entry => 
    entry.date >= startOfMonth
  );
  
  return monthlyEntries.reduce((total, entry) => total + entry.totalEmissions, 0);
};

export default mongoose.model('User', UserSchema);