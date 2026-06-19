require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const apiKeyMiddleware = require('./middleware/apiKeyMiddleware');
const errorMiddleware = require('./middleware/errorMiddleware');

const userRoutes = require('./routes/userRoutes');
const taskRoutes = require('./routes/taskRoutes');
const historyRoutes = require('./routes/historyRoutes');

// Connect to Database
connectDB();

const app = express();

// Middlewares
app.use(cors({
  origin: '*', // Allow all origins for dev/testing ease
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'x-api-key']
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Root Health Check Route (Bypasses API Key check for easy testing)
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date(),
    service: 'SDLC Project Management Utility Backend'
  });
});

// Apply API Key Middleware to protect all data endpoints
app.use(apiKeyMiddleware);

// Mount API Routes
app.use('/api/users', userRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/history', historyRoutes);

// Catch-all route for undefined API endpoints
app.use('*', (req, res, next) => {
  res.status(404);
  const error = new Error(`Not Found - ${req.originalUrl}`);
  next(error);
});

// Error handling middleware
app.use(errorMiddleware);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
