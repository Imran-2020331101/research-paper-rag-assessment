import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import config from './config/index.js';
import connectDB from './config/database.js';
import errorHandler from './middleware/errorHandler.js';
import paperController from './api/paperController.js';
import queryController from './api/queryController.js';

const app: Application = express();

connectDB();

// CORS
app.use(cors({
  origin: config.CORS_ORIGINS,
  credentials: true,
}));

app.use(express.json({ limit: config.MAX_FILE_SIZE }));
app.use(express.urlencoded({ extended: true, limit: config.MAX_FILE_SIZE }));

// Routes
app.post('/api/papers/upload', paperController.upload, paperController.uploadPaper);
app.get('/api/papers', paperController.getAllPapers);
app.get('/api/papers/:id', paperController.getById);
app.delete('/api/papers/:id', paperController.deleteById);
app.get('/api/papers/:id/stats', paperController.getPaperStats);

app.post('/api/query', queryController.query);
app.get('/api/queries/history', queryController.getRecentQueries);
app.get('/api/analytics/popular', queryController.getPopularQueries);



// 404 handler
app.use('*', (req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: 'Route not found',
    message: `${req.method} ${req.originalUrl} does not exist`,
  });
});

app.use(errorHandler);

export default app;
