const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true
  },
  age: {
    type: Number,
    required: true
  },
  weight: {
    type: Number,
    required: true
  },
  height: {
    type: Number,
    required: true
  },
  gender: {
    type: String,
    enum: ['male', 'female'],
    required: true
  },
  activityLevel: {
    type: String,
    enum: ['sedentary', 'light', 'moderate', 'active', 'very_active'],
    required: true
  },
  bmr: {
    type: Number,
    default: 0
  },
  dailyCalorieGoal: {
    type: Number,
    default: 2000
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Calculate BMR before saving
userSchema.pre('save', async function(next) {
  if (this.isModified('weight') || this.isModified('height') || 
      this.isModified('age') || this.isModified('gender')) {
    
    // Mifflin-St Jeor Equation
    if (this.gender === 'male') {
      this.bmr = 10 * this.weight + 6.25 * this.height - 5 * this.age + 5;
    } else {
      this.bmr = 10 * this.weight + 6.25 * this.height - 5 * this.age - 161;
    }

    // Activity multiplier
    const activityMultipliers = {
      sedentary: 1.2,
      light: 1.375,
      moderate: 1.55,
      active: 1.725,
      very_active: 1.9
    };

    this.dailyCalorieGoal = Math.round(this.bmr * activityMultipliers[this.activityLevel]);
  }

  if (this.isModified('password')) {
    this.password = await bcrypt.hash(this.password, 10);
  }
  next();
});

userSchema.methods.comparePassword = async function(password) {
  return await bcrypt.compare(password, this.password);
};

module.exports = mongoose.model('User', userSchema);