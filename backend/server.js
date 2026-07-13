require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');

const authRoutes = require('./routes/auth');
const contentRoutes = require('./routes/content');
const travelRoutes = require('./routes/travel');
const bookingRoutes = require('./routes/bookingRoutes');
const placesRoutes = require('./routes/places');
const paymentRoutes = require('./routes/paymentRoutes');

const app = express();

// Security and middleware - CORS before everything else
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json());
app.use(helmet({
  crossOriginResourcePolicy: false,
}));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/content', contentRoutes);
app.use('/api/travel', travelRoutes);
app.use('/api/booking', bookingRoutes);
app.use('/api/places', placesRoutes);
app.use('/api/payment', paymentRoutes);

const PORT = process.env.PORT || 5000;
const DB_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/travel_explorer';

mongoose.connect(DB_URI)
  .then(async () => {
    console.log('Connected to MongoDB');
    const { seedIfEmpty } = require('./utils/seedDemo');
    await seedIfEmpty();
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error('Database connection error:', err);
  });
