import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import config from './config/config.js';
import connectDB from './database/database.js';
import userRouter from './routes/user.routes.js';
import analyzeRouter from './routes/analysis.routes.js';
import insightsRouter from './routes/insights.routes.js';
import errorMiddleware from './middlewares/error.middleware.js';
import { connectRedis } from './config/redis.js';

// Initialize Express
const app = express();

// Database Connection
connectDB();

// Redis Connection
connectRedis();

// Middlewares
app.use(cors({
    origin: ['http://localhost:5173'],
    credentials: true,
}));
app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));

// API Routes
app.use("/api/v1/user/auth", userRouter);
app.use("/api/v1/analyze", analyzeRouter);
app.use("/api/v1/insights", insightsRouter);

// Global Error Handler
app.use(errorMiddleware);

// Server Startup
const { PORT } = config;
app.listen(PORT, 'localhost', () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`💡 Mode: ${config.NODE_ENV}`);
});
