const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const HealthLog = require('../models/HealthLog');

// Save daily health log
router.post('/log', auth, async (req, res) => {
  try {
    const { calories, steps, water, sleep, meals } = req.body;
    
    // Get today's date at midnight
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    let healthLog = await HealthLog.findOne({
      user: req.userId,
      date: {
        $gte: today,
        $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000)
      }
    });

    if (healthLog) {
      // Update existing log
      healthLog.calories = calories || healthLog.calories;
      healthLog.steps = steps || healthLog.steps;
      healthLog.water = water || healthLog.water;
      healthLog.sleep = sleep || healthLog.sleep;
      if (meals) healthLog.meals.push(...meals);
    } else {
      // Create new log
      healthLog = new HealthLog({
        user: req.userId,
        calories: calories || 0,
        steps: steps || 0,
        water: water || 0,
        sleep: sleep || 0,
        meals: meals || []
      });
    }

    await healthLog.save();
    res.json(healthLog);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get today's log
router.get('/today', auth, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const healthLog = await HealthLog.findOne({
      user: req.userId,
      date: {
        $gte: today,
        $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000)
      }
    });

    res.json(healthLog || { 
      calories: 0, 
      steps: 0, 
      water: 0, 
      sleep: 0, 
      meals: [] 
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add meal
router.post('/meal', auth, async (req, res) => {
  try {
    const { name, calories, carbs, protein, fat, time } = req.body;
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    let healthLog = await HealthLog.findOne({
      user: req.userId,
      date: {
        $gte: today,
        $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000)
      }
    });

    if (!healthLog) {
      healthLog = new HealthLog({
        user: req.userId,
        calories: 0,
        steps: 0,
        water: 0,
        sleep: 0,
        meals: []
      });
    }

    healthLog.meals.push({
      name,
      calories,
      carbs,
      protein,
      fat,
      time
    });

    healthLog.calories += calories;
    await healthLog.save();
    
    res.json(healthLog);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get weekly summary
router.get('/weekly', auth, async (req, res) => {
  try {
    const endDate = new Date();
    endDate.setHours(23, 59, 59, 999);
    
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 7);
    startDate.setHours(0, 0, 0, 0);

    const weeklyLogs = await HealthLog.find({
      user: req.userId,
      date: {
        $gte: startDate,
        $lte: endDate
      }
    }).sort({ date: 1 });

    res.json(weeklyLogs);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;