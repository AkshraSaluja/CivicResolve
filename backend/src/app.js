import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import errorHandler from './middlewares/errorHandler.js';


const app = express();

// Security headers
app.use(helmet());

// Cross-Origin Resource Sharing
app.use(cors());

// HTTP request logging (development-friendly format)
app.use(morgan('dev'));

// Parse incoming JSON request bodies
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'CivicResolve Backend is running',
  });
});

// routes mounted here
app.use(errorHandler);


export default app;