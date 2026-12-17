require('dotenv').config();
const express = require('express');
const path = require('path');
const { connectDB, closeDB } = require('./config/db');
const orderRoutes = require('./routes/orderRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// API Routes
app.use('/api', orderRoutes);

// Serve bill page explicitly
app.get('/bill', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'bill.html'));
});

// Handle unknown API routes
app.use('/api/*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'API endpoint not found'
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON payload'
    });
  }

  console.error('Unexpected error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error'
  });
});

/**
 * Connects to the database and starts the Express server
 */
async function startServer() {
  try {
    // Check required environment variables
    if (!process.env.MONGODB_URI || !process.env.DB_NAME) {
      throw new Error('Required environment variables are missing. Please check .env file.');
    }

    // Connect to MongoDB
    await connectDB();

    // Start server
    const server = app.listen(PORT, () => {
      console.log(`Canteen Billing System running on http://localhost:${PORT}`);
    });

    // Graceful shutdown: stop accepting new connections before closing DB
    const shutdown = async (signal) => {
      console.log(`\nReceived ${signal}. Shutting down gracefully...`);
      server.close(async (closeErr) => {
        if (closeErr) {
          console.error('Error closing HTTP server:', closeErr);
        }
        try {
          await closeDB();
          process.exit(closeErr ? 1 : 0);
        } catch (dbErr) {
          console.error('Error closing MongoDB connection:', dbErr);
          process.exit(1);
        }
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));

  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
}

startServer();
