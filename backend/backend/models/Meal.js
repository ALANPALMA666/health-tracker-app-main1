const mongoose = require('mongoose');

const mealPlanSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: Date,
    default: Date.now
  },
  meals: [{
    type: {
      type: String,
      enum: ['breakfast', 'lunch', 'dinner', 'snack'],
      required: true
    },
    name: String,
    calories: Number,
    carbs: Number,
    protein: Number,
    fat: Number,
    recipe: String,
    ingredients: [String]
  }],
  totalCalories: Number,
  isGenerated: {
    type: Boolean,
    default: true
  }
});

module.exports = mongoose.model('MealPlan', mealPlanSchema);