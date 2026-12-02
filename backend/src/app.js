
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const cartRoutes = require('./routes/cartRoutes');
const wishlistRoutes = require('./routes/wishlistRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const orderRoutes = require('./routes/orderRoutes');
const adminRoutes = require('./routes/adminRoutes');

const {
  notFound,
  errorHandler,
} = require('./middleware/errorMiddleware');

const app = express();

// ===============================
// Security Middleware
// ===============================
app.use(helmet());

// ===============================
// CORS Configuration
// ===============================

const allowedOrigins = [
  'https://ecommerce-role-based.vercel.app',
  'http://localhost:5173',
  ...(process.env.CLIENT_URL || '')
    .split(',')
    .map((origin) => origin.trim().replace(/\/$/, ''))
    .filter(Boolean),
];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without origin (Postman, server-to-server)
      if (!origin) {
        return callback(null, true);
      }

      // Allow only trusted frontend origins
      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      console.error('CORS blocked origin:', origin);
      console.error('Allowed origins:', allowedOrigins);

      return callback(
        new Error(`CORS blocked for origin: ${origin}`)
      );
    },
    credentials: true,
  })
);

// Handle preflight requests
app.options('*', cors());

// ===============================
// Logging Middleware
// ===============================
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// ===============================
// Body Parser Middleware
// ===============================
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ===============================
// Root Route
// ===============================
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Ecommerce API is running successfully 🚀',
  });
});

// ===============================
// Health Check Route
// ===============================
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

// ===============================
// API Routes
// ===============================
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);

// ===============================
// 404 Middleware
// ===============================
app.use(notFound);

// ===============================
// Error Handler
// ===============================
app.use(errorHandler);

module.exports = app;
