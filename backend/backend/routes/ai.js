const router = require('express').Router();
const auth = require('../middleware/auth');
const User = require('../models/User');
const DailyLog = require('../models/DailyLog');

router.post('/chat', auth, async (req, res) => {
  try {
    const { message } = req.body;
    const user = await User.findById(req.userId);
    const today = new Date().setHours(0, 0, 0, 0);
    const log = await DailyLog.findOne({ userId: req.userId, date: today });
    
    const context = `User: ${user.username}, Age: ${user.age}, Weight: ${user.weight}kg, Height: ${user.height}cm, Gender: ${user.gender}, Activity: ${user.activityLevel}. Today's stats: ${log?.calories || 0} calories, ${log?.steps || 0} steps, ${log?.water || 0}L water, ${log?.sleep || 0}h sleep.`;
    
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [
          { role: 'system', content: `You are a health and fitness assistant. ${context}` },
          { role: 'user', content: message }
        ],
        max_tokens: 150
      })
    });
    
    const data = await response.json();
    res.json({ response: data.choices[0].message.content });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;