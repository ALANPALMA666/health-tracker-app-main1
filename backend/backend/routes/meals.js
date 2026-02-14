const router = require('express').Router();
const auth = require('../middleware/auth');
const Meal = require('../models/Meal');
const User = require('../models/User');

router.post('/', auth, async (req, res) => {
  try {
    const meal = new Meal({ ...req.body, userId: req.userId });
    await meal.save();
    res.json(meal);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/today', auth, async (req, res) => {
  try {
    const today = new Date().setHours(0, 0, 0, 0);
    const meals = await Meal.find({ userId: req.userId, date: { $gte: today } });
    res.json(meals);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/plan', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    const bmr = calculateBMR(user);
    const tdee = calculateTDEE(bmr, user.activityLevel);
    
    const plan = {
      breakfast: { name: 'Oatmeal with Berries', calories: Math.round(tdee * 0.25), carbs: 45, protein: 10, fat: 8 },
      lunch: { name: 'Grilled Chicken Salad', calories: Math.round(tdee * 0.35), carbs: 30, protein: 35, fat: 15 },
      dinner: { name: 'Salmon with Vegetables', calories: Math.round(tdee * 0.30), carbs: 25, protein: 30, fat: 20 },
      snack: { name: 'Greek Yogurt', calories: Math.round(tdee * 0.10), carbs: 15, protein: 12, fat: 5 }
    };
    res.json(plan);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

function calculateBMR(user) {
  if (user.gender === 'male') {
    return 10 * user.weight + 6.25 * user.height - 5 * user.age + 5;
  }
  return 10 * user.weight + 6.25 * user.height - 5 * user.age - 161;
}

function calculateTDEE(bmr, activityLevel) {
  const multipliers = { sedentary: 1.2, light: 1.375, moderate: 1.55, active: 1.725, very_active: 1.9 };
  return bmr * (multipliers[activityLevel] || 1.2);
}

module.exports = router;
