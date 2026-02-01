import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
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
        required: true,
        minlength: 6
    },
    healthData: {
        age: Number,
        weight: Number,
        height: Number,
        gender: String,
        activityLevel: String,
        goals: [String]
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
    mealPlans: [{
        date: Date,
        meals: [{
            type: String,
            name: String,
            ingredients: [String],
            nutrition: {
                calories: Number,
                carbs: Number,
                protein: Number,
                fat: Number
            }
        }]
    }]
}, {
    timestamps: true
});

userSchema.pre('save', async function(next) {
    if (!this.isModified('password')) return next();
    this.password = await bcrypt.hash(this.password, 12);
    next();
});

userSchema.methods.comparePassword = async function(password) {
    return await bcrypt.compare(password, this.password);
};

export default mongoose.model('User', userSchema);