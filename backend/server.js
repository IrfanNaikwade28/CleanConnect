const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');
const path = require('path');
const errorHandler = require('./middleware/error');

// Load env vars
dotenv.config();

// Connect to database
connectDB();

// Route files
const auth = require('./routes/auth');
const bins = require('./routes/bins');
const reports = require('./routes/reports');
const tasks = require('./routes/tasks');
const rewards = require('./routes/rewards');
const users = require('./routes/users');
const chatbot = require('./routes/chatbot');
const analytics = require('./routes/analytics');

const app = express();

// Body parser
app.use(express.json());

// Enable CORS
app.use(cors());

// Set static folder for uploaded images
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Mount routers
app.use('/api/auth', auth);
app.use('/api/bins', bins);
app.use('/api/reports', reports);
app.use('/api/tasks', tasks);
app.use('/api/rewards', rewards);
app.use('/api/users', users);
app.use('/api/chatbot', chatbot);
app.use('/api/analytics', analytics);

// Error handler middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
  console.log(`Error: ${err.message}`);
  // Close server & exit process
  server.close(() => process.exit(1));
});
