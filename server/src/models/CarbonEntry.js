import mongoose from 'mongoose';

const CarbonEntrySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: Date,
    default: Date.now
  },
  transport: {
    vehicleType: {
      type: String,
      enum: ['petrol', 'diesel', 'ev', 'hybrid', 'public', 'walking', 'cycling'],
      required: true
    },
    distance: {
      type: Number,
      required: true,
      min: 0
    },
    fuelEfficiency: Number, // km/l for petrol/diesel, kWh/100km for EV
    emissions: Number // calculated CO2 in kg
  },
  electricity: {
    consumption: {
      type: Number,
      required: true,
      min: 0
    }, // kWh
    source: {
      type: String,
      enum: ['coal', 'solar', 'hydro', 'wind', 'nuclear', 'grid'],
      default: 'grid'
    },
    emissions: Number // calculated CO2 in kg
  },
  cooking: {
    fuelType: {
      type: String,
      enum: ['lpg', 'electric', 'biomass', 'solar'],
      default: 'lpg'
    },
    usage: Number, // hours or kg
    emissions: Number // calculated CO2 in kg
  },
  other: {
    description: String,
    emissions: Number
  },
  totalEmissions: {
    type: Number,
    required: true
  },
  mitigationSuggestions: [{
    category: String,
    suggestion: String,
    potentialReduction: Number, // kg CO2
    implemented: { type: Boolean, default: false }
  }],
  location: {
    city: String,
    state: String,
    coordinates: {
      lat: Number,
      lng: Number
    }
  }
}, {
  timestamps: true
});

// Calculate total emissions before saving
CarbonEntrySchema.pre('save', function(next) {
  this.totalEmissions = 
    (this.transport?.emissions || 0) +
    (this.electricity?.emissions || 0) +
    (this.cooking?.emissions || 0) +
    (this.other?.emissions || 0);
  next();
});

// Index for efficient queries
CarbonEntrySchema.index({ user: 1, date: -1 });
CarbonEntrySchema.index({ date: -1 });

export default mongoose.model('CarbonEntry', CarbonEntrySchema);