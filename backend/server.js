const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const dns = require('dns');

// Force IPv4 resolution first on Windows networks to prevent IPv6 DNS fetch failed timeouts
if (dns.setDefaultResultOrder) {
  dns.setDefaultResultOrder('ipv4first');
}

// Disable TLS verification for NIC (Government) API SSL certificates
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';


// Load environment variables
dotenv.config();

// Import routes
const authRoutes = require('./routes/auth');
const expenseRoutes = require('./routes/expenses');
const incomeRoutes = require('./routes/incomes');
const cropRoutes = require('./routes/crops');
const reportRoutes = require('./routes/reports');
const dashboardRoutes = require('./routes/dashboard');
const taskRoutes = require('./routes/tasks');
const dailyPriceRoutes = require('./routes/dailyPrices');
const billScanRoutes = require('./routes/billScan');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
// Serve static files from the uploads directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Connect to MongoDB
const mongooseOptions = {
  serverSelectionTimeoutMS: 30000,
  socketTimeoutMS: 45000,
  connectTimeoutMS: 30000,
  maxPoolSize: 10,
  retryWrites: true,
};

const connectWithRetry = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, mongooseOptions);
    console.log('✅ MongoDB Connected Successfully');
  } catch (err) {
    console.error('❌ MongoDB Connection Error:', err.message);
    console.log('🔄 Retrying MongoDB connection in 5 seconds...');
    setTimeout(connectWithRetry, 5000);
  }
};

connectWithRetry();

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/incomes', incomeRoutes);
app.use('/api/crops', cropRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/daily-prices', dailyPriceRoutes);
app.use('/api/expenses/scan-bill', billScanRoutes);

// Health check route
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  if (err.message === 'Unauthenticated' || err.name === 'UnauthorizedError') {
    return res.status(401).json({ message: 'Authentication Error: Unauthenticated' });
  }
  res.status(500).json({ message: 'Something went wrong!', error: err.message });
});

const { startScheduler } = require('./services/pushScheduler');

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📡 API available at http://localhost:${PORT}/api`);
  startScheduler();
});

