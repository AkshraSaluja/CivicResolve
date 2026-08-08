import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import config from './config/env.js';
import { generalLimiter, authLimiter } from './middlewares/rateLimiter.js';
import errorHandler from './middlewares/errorHandler.js';
import complaintRouter from './routes/complaint.routes.js';
import authRouter from './routes/auth.routes.js';
import healthRouter from './routes/health.routes.js';
import userRouter from './routes/user.routes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Security headers
app.use(
  helmet({
    crossOriginResourcePolicy: false,
  })
);

// Cross-Origin Resource Sharing
app.use(cors({ origin: config.frontendUrl || true }));

// Global rate limiting
app.use(generalLimiter);

// HTTP request logging
app.use(morgan('dev'));

// Parse incoming JSON request bodies
app.use(express.json());

// Serve uploaded files statically
app.use('/uploads', express.static(path.resolve(__dirname, '../uploads')));

// Mount API routes
app.use('/api', healthRouter);
app.use('/api/auth', authLimiter, authRouter);
app.use('/api/complaints', complaintRouter);
app.use('/api/users', userRouter);

// SPA Static File Serving & Wildcard Catch-All Route for Frontend Routing
const frontendDistPath = path.resolve(__dirname, '../../frontend/dist');
app.use(express.static(frontendDistPath));

app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
    return next();
  }
  const indexPath = path.join(frontendDistPath, 'index.html');
  if (fs.existsSync(indexPath)) {
    return res.sendFile(indexPath);
  }
  next();
});

// Global Error Handler Middleware
app.use(errorHandler);

export default app;