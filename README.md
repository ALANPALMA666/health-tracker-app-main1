# Health Tracker App

A fullstack health tracking application with MongoDB, Express, and vanilla JavaScript.

## Project Structure

```
health-tracker-app/
├── backend/          # Node.js/Express API
│   ├── config/       # Database configuration
│   ├── controllers/  # Route controllers
│   ├── middleware/   # Authentication middleware
│   ├── models/       # MongoDB models
│   ├── routes/       # API routes
│   ├── .env          # Environment variables
│   ├── package.json  # Backend dependencies
│   └── server.js     # Main server file
└── frontend/         # HTML/CSS/JS frontend
    ├── index.html    # Main HTML file
    ├── script.js     # JavaScript functionality
    └── styles.css    # CSS styling
```

## Setup Instructions

### Backend Setup
1. Navigate to backend folder:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the server:
   ```bash
   npm start
   ```
   Server runs on http://localhost:3001

### Frontend Setup
1. Open `frontend/index.html` in your browser
2. Or serve with a simple HTTP server:
   ```bash
   cd frontend
   python -m http.server 8000
   ```
   Then visit http://localhost:8000

## Features
- User authentication (register/login)
- Guest mode access
- Daily health logging
- AI-generated meal plans
- Weekly analytics
- AI health assistant chat
- Responsive design

## Database
- MongoDB Atlas cluster connected
- User data with health metrics
- Daily logs and meal plans stored