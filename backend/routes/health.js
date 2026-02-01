import express from 'express';
import User from '../models/User.js';
import { authenticate } from '../middleware/auth.js';
import { validateDailyLog, handleValidationErrors } from '../middleware/validation.js';

const router = express.Router();

// Daily Logs
router.post('/logs/daily', authenticate, validateDailyLog, handleValidationErrors, async (req, res) => {
    try {
        const logData = {
            ...req.body,
            date: new Date()
        };
        
        req.user.dailyLogs.push(logData);
        await req.user.save();
        
        res.status(201).json({ message: 'Log added successfully', log: logData });
    } catch (error) {
        res.status(500).json({ error: 'Failed to add log' });
    }
});

router.get('/logs/:date', authenticate, async (req, res) => {
    try {
        const date = req.params.date;
        
        // Validate date format
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            return res.status(400).json({ error: 'Invalid date format. Use YYYY-MM-DD' });
        }
        
        const log = req.user.dailyLogs.find(log => 
            new Date(log.date).toISOString().split('T')[0] === date
        );
        
        res.json({ log: log || null });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch log' });
    }
});

// Meal Plans
router.get('/meal-plans/:date', authenticate, async (req, res) => {
    try {
        const date = req.params.date;
        
        // Validate date format
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            return res.status(400).json({ error: 'Invalid date format. Use YYYY-MM-DD' });
        }
        
        let mealPlan = req.user.mealPlans.find(plan => 
            new Date(plan.date).toISOString().split('T')[0] === date
        );
        
        if (!mealPlan) {
            const generatedPlan = generateMealPlan();
            req.user.mealPlans.push({
                date: new Date(date),
                meals: generatedPlan
            });
            await req.user.save();
            
            return res.json({ mealPlan: generatedPlan, generated: true });
        }
        
        res.json({ mealPlan: mealPlan.meals, generated: false });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch meal plan' });
    }
});

// AI Chat
router.post('/ai/chat', authenticate, async (req, res) => {
    try {
        const { message } = req.body;
        
        // Validate message
        if (!message || message.length > 500) {
            return res.status(400).json({ error: 'Message must be 1-500 characters' });
        }
        
        const responses = [
            `Based on your health data, I recommend staying hydrated and maintaining regular meals.`,
            "Consider adding more protein to your diet for better muscle recovery.",
            "Your activity level looks good! Keep up the consistent exercise routine.",
            "Try to get 7-8 hours of sleep for optimal health benefits."
        ];
        
        const response = responses[Math.floor(Math.random() * responses.length)];
        res.json({ response });
    } catch (error) {
        res.status(500).json({ error: 'AI service unavailable' });
    }
});

// Analytics
router.get('/analytics/weekly', authenticate, async (req, res) => {
    try {
        const weeklyData = req.user.dailyLogs
            .slice(-7)
            .map(log => ({
                date: log.date,
                calories: log.calories || 0,
                steps: log.steps || 0,
                water: log.waterIntake || 0,
                sleep: log.sleepHours || 0
            }));
        
        res.json({ weeklyData });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch analytics' });
    }
});

function generateMealPlan() {
    return [
        {
            type: 'breakfast',
            name: 'Protein Oatmeal with Berries',
            ingredients: ['Oats', 'Protein powder', 'Mixed berries', 'Almond milk'],
            nutrition: { calories: 350, carbs: 45, protein: 25, fat: 8 }
        },
        {
            type: 'lunch',
            name: 'Grilled Chicken Salad',
            ingredients: ['Chicken breast', 'Mixed greens', 'Cherry tomatoes', 'Avocado'],
            nutrition: { calories: 450, carbs: 20, protein: 35, fat: 22 }
        },
        {
            type: 'dinner',
            name: 'Salmon with Quinoa',
            ingredients: ['Salmon fillet', 'Quinoa', 'Asparagus', 'Lemon'],
            nutrition: { calories: 500, carbs: 40, protein: 30, fat: 25 }
        },
        {
            type: 'snack',
            name: 'Greek Yogurt with Nuts',
            ingredients: ['Greek yogurt', 'Almonds', 'Honey'],
            nutrition: { calories: 200, carbs: 15, protein: 18, fat: 10 }
        }
    ];
}

export default router;