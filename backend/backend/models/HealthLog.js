const mongoose = require('mongoose');

const healthLogSchema = new mongoose.Schema({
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
  calories: {
    type: Number,
    default: 0
  },
  steps: {
    type: Number,
    default: 0
  },
  water: {
    type: Number,
    default: 0
  },
  sleep: {
    type: Number,
    default: 0
  },
  meals: [{
    name: String,
    calories: Number,
    carbs: Number,
    protein: Number,
    fat: Number,
    time: String
  }],
  mood: {
    type: Number,
    min: 1,
    max: 5
  },
  notes: String
});

// Index for faster queries
healthLogSchema.index({ user: 1, date: -1 });

module.exports = mongoose.model('HealthLog', healthLogSchema);