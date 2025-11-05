import mongoose from 'mongoose';

const carbonFootprintSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: Date,
    default: Date.now,
    required: true
  },
  category: {
    type: String,
    required: true,
    enum: ['transportation', 'energy', 'food', 'waste', 'other']
  },
  subCategory: {
    type: String,
    required: true
  },
  activity: {
    type: String,
    required: true
  },
  value: {
    type: Number,
    required: true
  },
  unit: {
    type: String,
    required: true,
    enum: ['kgCO2e', 'gCO2e', 'tCO2e']
  },
  details: {
    type: Map,
    of: mongoose.Schema.Types.Mixed
  },
  isVerified: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Index for faster querying
carbonFootprintSchema.index({ user: 1, date: 1, category: 1 });

// Virtual for formatted date
dateSchema.virtual('formattedDate').get(function() {
  return this.date.toISOString().split('T')[0];
});

export default mongoose.model('CarbonFootprint', carbonFootprintSchema);
