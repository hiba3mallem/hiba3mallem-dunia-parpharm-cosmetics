require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/db');

// ── Connect to MongoDB ────────────────────────────────────────────────────────
connectDB();

const app = express();

// ── Security Middleware ───────────────────────────────────────────────────────
// Set secure HTTP headers
app.use(helmet());

// CORS — allow only specified origin(s)
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true,
  })
);

// Request logger (skip in test env)
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
}

// Body parsers
app.use(express.json({ limit: '10kb' })); // Limit body size to prevent payload attacks
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// ── Rate Limiting ─────────────────────────────────────────────────────────────
// Strict limit on auth routes (brute-force protection)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  message: {
    success: false,
    message: 'Too many requests from this IP. Please try again in 15 minutes.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// General API limiter
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api/', generalLimiter);
app.use('/api/auth', authLimiter);

// ── Routes ────────────────────────────────────────────────────────────────────
const authRoutes      = require('./routes/authRoutes');
const productRoutes   = require('./routes/productRoutes');
const orderRoutes     = require('./routes/orderRoutes');
const categoryRoutes  = require('./routes/categoryRoutes');
const cartRoutes      = require('./routes/cartRoutes');
const addressRoutes   = require('./routes/addressRoutes');
const deliveryRoutes  = require('./routes/deliveryRoutes');
const invoiceRoutes   = require('./routes/invoiceRoutes');
const promoPackRoutes = require('./routes/promoPackRoutes');
const loyaltyRoutes   = require('./routes/loyaltyRoutes');
const adminRoutes     = require('./routes/adminRoutes');

app.use('/api/auth',        authRoutes);
app.use('/api/products',    productRoutes);
app.use('/api/orders',      orderRoutes);
app.use('/api/categories',  categoryRoutes);
app.use('/api/cart',        cartRoutes);
app.use('/api/addresses',   addressRoutes);
app.use('/api/deliveries',  deliveryRoutes);
app.use('/api/invoices',    invoiceRoutes);
app.use('/api/promo-packs', promoPackRoutes);
app.use('/api/loyalty',     loyaltyRoutes);
app.use('/api/admin',       adminRoutes);

// ── Health Check ──────────────────────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Dunia Parpharm API is running 🌿',
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development',
  });
});

// ── 404 Handler ───────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route not found: ${req.originalUrl}` });
});

// ── Global Error Handler (MUST be last) ──────────────────────────────────────
const errorHandler = require('./middleware/errorHandler');
app.use(errorHandler);

// ── Start Server ──────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🌿 Dunia Parpharm API`);
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`📡 API base: http://localhost:${PORT}/api\n`);
});