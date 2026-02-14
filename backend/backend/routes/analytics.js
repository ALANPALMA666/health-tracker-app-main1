const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const HealthLog = require('../models/HealthLog');

// Get comprehensive analytics
router.get('/dashboard', auth, async (req, res) => {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const logs = await HealthLog.find({
      user: req.userId,
      date: { $gte: thirtyDaysAgo }
    }).sort({ date: 1 });

    // Calculate statistics
    const stats = {
      average: {
        calories: 0,
        steps: 0,
        water: 0,
        sleep: 0
      },
      trends: {
        calories: [],
        steps: [],
        water: [],
        sleep: []
      },
      bestDay: null,
      consistency: {}
    };

    if (logs.length > 0) {
      // Averages
      stats.average.calories = Math.round(logs.reduce((sum, log) => sum + log.calories, 0) / logs.length);
      stats.average.steps = Math.round(logs.reduce((sum, log) => sum + log.steps, 0) / logs.length);
      stats.average.water = +(logs.reduce((sum, log) => sum + log.water, 0) / logs.length).toFixed(1);
      stats.average.sleep = +(logs.reduce((sum, log) => sum + log.sleep, 0) / logs.length).toFixed(1);

      // Trends (last 7 days)
      const last7Days = logs.slice(-7);
      stats.trends = {
        calories: last7Days.map(log => ({ date: log.date, value: log.calories })),
        steps: last7Days.map(log => ({ date: log.date, value: log.steps })),
        water: last7Days.map(log => ({ date: log.date, value: log.water })),
        sleep: last7Days.map(log => ({ date: log.date, value: log.sleep }))
      };

      // Best day
      stats.bestDay = logs.reduce((best, log) => {
        const score = (log.steps / 10000) + (log.water / 2) + (log.sleep / 8);
        return score > (best.score || 0) ? { date: log.date, score } : best;
      }, {});
    }

    res.json(stats);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;