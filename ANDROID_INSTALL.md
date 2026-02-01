# 📱 Install Health Tracker as Android App

## Method 1: PWA Installation (Recommended)

1. **Deploy your app online** (use Netlify, Vercel, or GitHub Pages):
   - Upload `frontend/` folder to hosting service
   - Get your app URL (e.g., `https://yourapp.netlify.app`)

2. **Install on Android**:
   - Open Chrome browser on Android
   - Visit your app URL
   - Tap menu (3 dots) → "Add to Home screen"
   - Tap "Install" when prompted
   - App appears on home screen like native app

## Method 2: Local Network Access

1. **Start backend**: `cd backend && npm start`
2. **Serve frontend**: `cd frontend && python -m http.server 8000`
3. **Find your IP**: `ipconfig` (Windows) or `ifconfig` (Mac/Linux)
4. **Access on phone**: `http://YOUR_IP:8000`
5. **Install**: Chrome menu → "Add to Home screen"

## Method 3: Convert to Native App

### Using Capacitor (Ionic):
```bash
npm install -g @capacitor/cli
npx cap init HealthTracker com.yourname.healthtracker
npx cap add android
npx cap copy
npx cap open android
```

### Using Cordova:
```bash
npm install -g cordova
cordova create HealthTracker com.yourname.healthtracker HealthTracker
cordova platform add android
cordova build android
```

## Features as Android App:
- ✅ Works offline
- ✅ Home screen icon
- ✅ Full screen (no browser UI)
- ✅ Push notifications (with additional setup)
- ✅ Native app feel

## Quick Deploy Options:
- **Netlify**: Drag & drop `frontend/` folder
- **Vercel**: Connect GitHub repo
- **GitHub Pages**: Enable in repo settings