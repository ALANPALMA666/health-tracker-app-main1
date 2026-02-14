const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/health-tracker', {
    useNewUrlParser: true,
    useUnifiedTopology: true
}).catch(err => console.log('MongoDB connection error:', err));

// User Schema
const userSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    healthData: {
        age: Number,
        weight: Number,
        height: Number,
        gender: String,
        activityLevel: String,
        goals: [String],
        dailyCalorieTarget: Number
    },
    dailyLogs: [{
        date: { type: Date, default: Date.now },
        calories: Number,
        steps: Number,
        waterIntake: Number,
        sleepHours: Number,
        meals: [{
            name: String,
            calories: Number,
            carbs: Number,
            protein: Number,
            fat: Number,
            time: String
        }]
    }],
    createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);

// Auth middleware
const authenticate = async (req, res, next) => {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
        return res.status(401).json({ error: 'No token provided' });
    }
    
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'health-secret-key');
        req.user = await User.findById(decoded.userId);
        if (!req.user) {
            return res.status(401).json({ error: 'User not found' });
        }
        next();
    } catch (error) {
        res.status(401).json({ error: 'Invalid token' });
    }
};

// Auth Routes
app.post('/api/auth/register', async (req, res) => {
    try {
        const { username, email, password, healthData } = req.body;
        
        if (!username || !email || !password) {
            return res.status(400).json({ error: 'Missing required fields' });
        }
        
        const existingUser = await User.findOne({ $or: [{ email }, { username }] });
        if (existingUser) {
            return res.status(400).json({ error: 'User already exists' });
        }
        
        const hashedPassword = await bcrypt.hash(password, 10);
        
        const user = new User({
            username,
            email,
            password: hashedPassword,
            healthData: healthData || {}
        });
        
        await user.save();
        
        const token = jwt.sign(
            { userId: user._id },
            process.env.JWT_SECRET || 'health-secret-key',
            { expiresIn: '7d' }
        );
        
        res.status(201).json({ 
            success: true,
            token, 
            user: {
                id: user._id,
                username: user.username,
                email: user.email
            }
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ error: 'Registration failed' });
    }
});

app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        
        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password required' });
        }
        
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        
        const token = jwt.sign(
            { userId: user._id },
            process.env.JWT_SECRET || 'health-secret-key',
            { expiresIn: '7d' }
        );
        
        res.json({ 
            success: true,
            token, 
            user: {
                id: user._id,
                username: user.username,
                email: user.email
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Login failed' });
    }
});

// Daily logs
app.post('/api/logs/daily', authenticate, async (req, res) => {
    try {
        const { calories, steps, waterIntake, sleepHours, meals } = req.body;
        const user = req.user;
        const today = new Date().toISOString().split('T')[0];
        
        const existingLogIndex = user.dailyLogs.findIndex(log => 
            new Date(log.date).toISOString().split('T')[0] === today
        );
        
        const logData = {
            date: new Date(),
            calories: calories || 0,
            steps: steps || 0,
            waterIntake: waterIntake || 0,
            sleepHours: sleepHours || 0,
            meals: meals || []
        };
        
        if (existingLogIndex >= 0) {
            user.dailyLogs[existingLogIndex] = { ...user.dailyLogs[existingLogIndex], ...logData };
        } else {
            user.dailyLogs.push(logData);
        }
        
        await user.save();
        
        res.json({ success: true, message: 'Log saved successfully' });
    } catch (error) {
        console.error('Save log error:', error);
        res.status(500).json({ error: 'Failed to save log' });
    }
});

app.get('/api/logs/:date', authenticate, async (req, res) => {
    try {
        const { date } = req.params;
        const user = req.user;
        
        const log = user.dailyLogs.find(log => 
            new Date(log.date).toISOString().split('T')[0] === date
        );
        
        res.json({ success: true, log: log || null });
    } catch (error) {
        console.error('Get log error:', error);
        res.status(500).json({ error: 'Failed to get log' });
    }
});

// AI Chat
app.post('/api/ai/chat', async (req, res) => {
    try {
        const { message } = req.body;
        
        if (!message || message.trim() === '') {
            return res.status(400).json({ error: 'Message is required' });
        }
        
        const response = generateAIResponse(message);
        
        res.json({
            success: true,
            response: response,
            suggestions: getHealthSuggestions()
        });
        
    } catch (error) {
        console.error('AI Chat error:', error);
        res.status(500).json({ 
            error: 'AI service temporarily unavailable',
            response: 'I apologize, but I\'m having trouble processing your request right now. Please try again later.'
        });
    }
});

// Meal Plans
app.get('/api/meal-plans/:date', async (req, res) => {
    try {
        const mealPlan = generateMealPlan();
        
        res.json({
            success: true,
            mealPlan: mealPlan,
            generated: true
        });
        
    } catch (error) {
        console.error('Meal plan error:', error);
        res.status(500).json({ error: 'Failed to generate meal plan' });
    }
});

// Analytics
app.get('/api/analytics/weekly', authenticate, async (req, res) => {
    try {
        const user = req.user;
        const weeklyData = user.dailyLogs.slice(-7).map(log => ({
            date: log.date,
            calories: log.calories || 0,
            steps: log.steps || 0,
            water: log.waterIntake || 0,
            sleep: log.sleepHours || 0
        }));
        
        res.json({
            success: true,
            weeklyData: weeklyData
        });
        
    } catch (error) {
        console.error('Analytics error:', error);
        res.status(500).json({ error: 'Failed to get analytics' });
    }
});

// AI Helper Functions
function generateAIResponse(message) {
    const lowerMessage = message.toLowerCase();
    
    const responses = {
        'meal': "I recommend a balanced meal with lean protein, complex carbs, and healthy fats. Try grilled chicken with quinoa and roasted vegetables!",
        'breakfast': "Great choice! For breakfast, try protein oatmeal with berries or avocado toast with eggs. Both provide sustained energy.",
        'lunch': "For lunch, consider a protein-packed salad or whole grain wrap with lean protein and lots of vegetables.",
        'dinner': "Dinner should include lean protein and vegetables. Salmon with asparagus or chicken stir-fry are excellent options.",
        'snack': "Healthy snacks include Greek yogurt with nuts, apple with almond butter, or vegetable sticks with hummus.",
        'exercise': "Aim for 30 minutes of moderate activity daily. Mix cardio with strength training for best results.",
        'sleep': "Try to get 7-9 hours of quality sleep. Establish a relaxing bedtime routine and avoid screens before bed.",
        'water': "Drink at least 8 glasses of water daily. Carry a water bottle and sip throughout the day.",
        'weight': "Focus on consistent healthy habits rather than quick fixes. Track your progress weekly, not daily.",
        'protein': "Aim for 0.8-1g of protein per pound of body weight if you're active. Good sources: chicken, fish, eggs, legumes.",
        'hello': "Hello! I'm your health AI assistant. How can I help you with your wellness goals today?",
        'help': "I can help with meal planning, exercise suggestions, sleep tips, hydration tracking, and health advice. What do you need help with?"
    };
    
    for (const [keyword, response] of Object.entries(responses)) {
        if (lowerMessage.includes(keyword)) {
            return response;
        }
    }
    
    const defaultResponses = [
        "I'm here to help with your health goals! Could you tell me more about what you're looking for?",
        "That's a great question! For personalized advice, I need to know more about your specific goals.",
        "I specialize in nutrition and fitness advice. What specific area would you like help with today?",
        "Let me help you achieve your health goals. Are you looking for meal ideas, workout tips, or general wellness advice?"
    ];
    
    return defaultResponses[Math.floor(Math.random() * defaultResponses.length)];
}

function generateMealPlan() {
    const meals = [
        {
            type: 'breakfast',
            name: 'Protein Oatmeal with Berries',
            ingredients: ['Oats', 'Protein powder', 'Mixed berries', 'Almond milk', 'Chia seeds'],
            nutrition: { calories: 350, carbs: 45, protein: 25, fat: 8 }
        },
        {
            type: 'lunch',
            name: 'Grilled Chicken Salad',
            ingredients: ['Chicken breast', 'Mixed greens', 'Cherry tomatoes', 'Cucumber', 'Avocado', 'Olive oil'],
            nutrition: { calories: 450, carbs: 20, protein: 35, fat: 22 }
        },
        {
            type: 'dinner',
            name: 'Salmon with Quinoa',
            ingredients: ['Salmon fillet', 'Quinoa', 'Asparagus', 'Lemon', 'Herbs'],
            nutrition: { calories: 500, carbs: 40, protein: 30, fat: 25 }
        },
        {
            type: 'snack',
            name: 'Greek Yogurt with Nuts',
            ingredients: ['Greek yogurt', 'Almonds', 'Honey', 'Berries'],
            nutrition: { calories: 200, carbs: 15, protein: 18, fat: 10 }
        }
    ];
    
    return meals;
}

function getHealthSuggestions() {
    return [
        "Drink a glass of water right now",
        "Take a 5-minute stretch break",
        "Add vegetables to your next meal",
        "Go for a 10-minute walk",
        "Practice deep breathing for 2 minutes"
    ];
}

// Start server
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`Health Tracker API running on port ${PORT}`);
    console.log('AI Assistant: ✓ | Meal Generator: ✓ | Analytics: ✓');
});