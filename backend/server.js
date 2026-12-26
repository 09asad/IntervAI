require('dotenv').config();

const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const cookieParser = require('cookie-parser');

// Configuration
const connectDB = require('./config/database');

// Routes
const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const interviewRoutes = require('./routes/interview.routes');

// Middleware
const errorHandler = require('./middlewares/error.middleware');


// Socket
const authenticateSocket = require('./middlewares/socketAuth.middleware');
const interviewSocket = require('./sockets/interview.socket');

// Resume
const resumeRoutes = require('./routes/resume.routes');

const app = express();
const server = http.createServer(app);

const PORT = process.env.PORT || 5000;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

// Middlewares
app.use(cors({
  origin: CLIENT_URL,
  credentials: true
}));

app.use(express.json());
app.use(cookieParser());


// Socket.IO configuration
const io = new Server(server, {
  cors: {
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST'],
    credentials: true
  }
});

// Register authentication middleware
io.use(authenticateSocket);

// Register interview event handlers
interviewSocket(io);

// API Routes
app.use('/api', authRoutes);
app.use('/api', userRoutes);
app.use('/api', interviewRoutes);
app.use('/api', resumeRoutes);


// Health check
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK'
  });
});

// Error handling middleware
app.use(errorHandler);

// Start server
const start = async () => {
  try {
    await connectDB();

    server.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });

  } catch (error) {
    console.error('Startup error:', error);
    process.exit(1);
  }
};

start();