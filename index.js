require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const apiRoutes = require('./src/routes/api.routes');
const authRoutes = require('./src/routes/auth.routes');
const authMiddleware = require('./src/middleware/auth.middleware');
const monitoringEngine = require('./src/workers/monitor.worker');

const http = require('http');
const socketService = require('./src/services/socket.service');
const eventOrchestrator = require('./src/services/event.orchestrator');

const scoringService = require('./src/services/scoring.service');
const activityService = require('./src/services/activity.service');
const inboxService = require('./src/services/inbox.service');

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'frontend/dist')));

// Request logging middleware
app.use((req, res, next) => {
    console.log(`[API] ${req.method} ${req.url}`);
    next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api', authMiddleware, apiRoutes);

// Health Check
app.get('/health', (req, res) => {
    res.json({ status: 'OK', message: 'Candidate Engagement and Pipeline Agent is running' });
});

const setupGracefulShutdown = require('./src/utils/shutdown');

// Database Connection
mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log('Connected to MongoDB');
        
        // Initialize Core Systems
        eventOrchestrator.init();
        socketService.init(server);
        scoringService.init();
        monitoringEngine.start();
        inboxService.init();
        // ActivityService is self-initializing on import (constructor sets up listeners)
        
        server.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });

        setupGracefulShutdown(server);
    })
    .catch(err => {
        console.error('Could not connect to MongoDB', err);
    });

// SPA Catch-all: Send all other GET requests to React's index.html
app.use((req, res, next) => {
    if (req.method === 'GET' && !req.path.startsWith('/api') && !req.path.startsWith('/health')) {
        return res.sendFile(path.join(__dirname, 'frontend/dist', 'index.html'));
    }
    next();
});

// Error handling
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!' });
});
