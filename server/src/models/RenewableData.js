import mongoose from 'mongoose';

const RenewableDataSchema = new mongoose.Schema({
  date: {
    type: Date,
    default: Date.now,
    required: true
  },
  location: {
    state: String,
    city: String,
    coordinates: {
      lat: Number,
      lng: Number
    }
  },
  solar: {
    capacity: Number, // MW
    generation: Number, // MWh
    efficiency: Number, // %
    forecast: {
      next24h: Number,
      next7days: [Number]
    }
  },
  wind: {
    capacity: Number, // MW
    generation: Number, // MWh
    windSpeed: Number, // m/s
    forecast: {
      next24h: Number,
      next7days: [Number]
    }
  },
  hydro: {
    capacity: Number, // MW
    generation: Number, // MWh
    reservoirLevel: Number // %
  },
  total: {
    renewableGeneration: Number, // MWh
    totalGeneration: Number, // MWh
    renewablePercentage: Number // %
  },
  carbonOffset: {
    totalOffset: Number, // kg CO2 saved
    perMWh: Number // kg CO2 per MWh
  },
  source: {
    type: String,
    enum: ['mnre', 'openweather', 'manual', 'calculated'],
    default: 'calculated'
  },
  isLive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for efficient queries
RenewableDataSchema.index({ date: -1 });
RenewableDataSchema.index({ 'location.state': 1, date: -1 });

export default mongoose.model('RenewableData', RenewableDataSchema);