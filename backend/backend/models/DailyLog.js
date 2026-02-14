const mongoose = require('mongoose');

const dailyLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, default: Date.now },
  calories: { type: Number, default: 0 },
  steps: { type: Number, default: 0 },
  water: { type: Number, default: 0 },
  sleep: { type: Number, default: 0 }
});

dailyLogSchema.index({ userId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('DailyLog', dailyLogSchema);
