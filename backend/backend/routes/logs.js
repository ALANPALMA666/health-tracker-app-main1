const router = require('express').Router();
const auth = require('../middleware/auth');
const DailyLog = require('../models/DailyLog');

router.post('/', auth, async (req, res) => {
  try {
    const { calories, steps, water, sleep } = req.body;
    const today = new Date().setHours(0, 0, 0, 0);
    
    const log = await DailyLog.findOneAndUpdate(
      { userId: req.userId, date: today },
      { calories, steps, water, sleep },
      { upsert: true, new: true }
    );
    res.json(log);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/today', auth, async (req, res) => {
  try {
    const today = new Date().setHours(0, 0, 0, 0);
    const log = await DailyLog.findOne({ userId: req.userId, date: today });
    res.json(log || { calories: 0, steps: 0, water: 0, sleep: 0 });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/weekly', auth, async (req, res) => {
  try {
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const logs = await DailyLog.find({ userId: req.userId, date: { $gte: weekAgo } }).sort({ date: 1 });
    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
