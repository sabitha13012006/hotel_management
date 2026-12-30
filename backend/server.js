const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const hotelRoutes = require('./routes/hotelRoutes');
const { UPLOADS_DIR } = require('./middleware/upload');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

// Load environment variables from backend/.env if the file exists
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

// Middleware
app.use(cors({ origin: CLIENT_URL }));
app.use(express.json());

// Serve uploaded hotel images statically
app.use('/uploads', express.static(UPLOADS_DIR));

// Health check route to verify the server is running
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'Hotel Management API is running',
    timestamp: new Date().toISOString(),
  });
});

// Hotel CRUD API routes
app.use('/api/hotels', hotelRoutes);

// 404 & error handling middleware
app.use(notFoundHandler);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Backend server running at http://localhost:${PORT}`);
});
