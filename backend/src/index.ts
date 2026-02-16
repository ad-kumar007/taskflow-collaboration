import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { APP_CONFIG } from './config/constants';
import { errorHandler } from './middlewares/errorHandler';
import { initializeSocket } from './socket';

// Route imports
import authRoutes from './modules/auth/auth.routes';
import boardRoutes from './modules/board/board.routes';
import listRoutes from './modules/list/list.routes';
import taskRoutes from './modules/task/task.routes';
import activityRoutes from './modules/activity/activity.routes';

const app = express();
const httpServer = createServer(app);

// Initialize Socket.io
initializeSocket(httpServer);

// Global middleware
app.use(cors({ origin: APP_CONFIG.CLIENT_URL, credentials: true }));
app.use(express.json());

// Health check
app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/boards', boardRoutes);
app.use('/api', listRoutes);
app.use('/api', taskRoutes);
app.use('/api', activityRoutes);

// Centralized error handling
app.use(errorHandler);

// Start server
httpServer.listen(APP_CONFIG.PORT, () => {
    console.log(`🚀 Server running on http://localhost:${APP_CONFIG.PORT}`);
    console.log(`📡 WebSocket server ready`);
});

export default app;
