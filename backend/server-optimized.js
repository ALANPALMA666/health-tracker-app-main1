import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

dotenv.config();

const app = express();

// Database
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/healthtracker');

// User Model
const User = mongoose.model('User', new mongoose.Schema({
    username: String,
    email: { type: String, unique: true },
    password: String,
    healthData: {
        age: Number,
        weight: Number,
        height: Number,
        gender: String,
        activityLevel: String
    },
    dailyLogs: [{
        date: { type: Date, default: Date.now },
        calories: Number,
        steps: Number,
        waterIntake: Number,
        sleepHours: Number
    }]
}));

// Middleware
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(express.json());
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 100 }));

// Auth middleware
const auth = async (req, res, next) => {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ error: 'No token' });
    
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
        req.user = await User.findById(decoded.id);
        next();
    } catch (error) {
        res.status(401).json({ error: 'Invalid token' });
    }
};

// Routes
app.post('/api/auth/register', async (req, res) => {
    try {
        const { username, email, password, healthData } = req.body;
        const hashedPassword = await bcrypt.hash(password, 10);
        
        const user = new User({ username, email, password: hashedPassword, healthData });
        await user.save();
        
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'secret');
        res.json({ token, user: { id: user._id, username, email, healthData } });
    } catch (error) {
        res.status(400).json({ error: 'Registration failed' });
    }
});

app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        
        if (!user || !await bcrypt.compare(password, user.password)) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'secret');
        res.json({ token, user: { id: user._id, username: user.username, email, healthData: user.healthData } });
    } catch (error) {
        res.status(400).json({ error: 'Login failed' });
    }
});

app.post('/api/logs/daily', auth, async (req, res) => {
    req.user.dailyLogs.push({ ...req.body, date: new Date() });
    await req.user.save();
    res.json({ message: 'Log saved' });
});

app.get('/api/logs/:date', auth, async (req, res) => {
    const log = req.user.dailyLogs.find(l => 
        new Date(l.date).toISOString().split('T')[0] === req.params.date
    );
    res.json({ log });
});

app.get('/api/analytics/weekly', auth, async (req, res) => {
    const weeklyData = req.user.dailyLogs.slice(-7).map(log => ({
        date: log.date,
        calories: log.calories || 0,
        steps: log.steps || 0,
        water: log.waterIntake || 0,
        sleep: log.sleepHours || 0
    }));
    res.json({ weeklyData });
});

// Public routes (no auth)
app.post('/api/ai/chat', (req, res) => {
    const responses = [
        "Stay hydrated and eat balanced meals!",
        "Add more protein for muscle recovery.",
        "Keep up the exercise routine!",
        "Aim for 7-8 hours of sleep.",
        "Track water intake - 8 glasses daily.",
        "Include fruits and vegetables in meals."
    ];
    res.json({ response: responses[Math.floor(Math.random() * responses.length)] });
});

app.get('/api/meal-plans/:date', (req, res) => {
    const mealPlan = [
        { type: 'breakfast', name: 'Protein Oatmeal', ingredients: ['Oats', 'Protein powder', 'Berries'], nutrition: { calories: 350, carbs: 45, protein: 25, fat: 8 } },
        { type: 'lunch', name: 'Chicken Salad', ingredients: ['Chicken', 'Greens', 'Tomatoes'], nutrition: { calories: 450, carbs: 20, protein: 35, fat: 22 } },
        { type: 'dinner', name: 'Salmon & Quinoa', ingredients: ['Salmon', 'Quinoa', 'Asparagus'], nutrition: { calories: 500, carbs: 40, protein: 30, fat: 25 } },
        { type: 'snack', name: 'Greek Yogurt', ingredients: ['Yogurt', 'Almonds', 'Honey'], nutrition: { calories: 200, carbs: 15, protein: 18, fat: 10 } }
    ];
    res.json({ mealPlan, generated: true });
});

app.get('/', (req, res) => res.json({ message: 'Health Tracker API', status: 'running' }));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));