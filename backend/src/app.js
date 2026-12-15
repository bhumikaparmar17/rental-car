import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { apiRouter } from './routes/index.js';
import { errorHandler, notFound } from './middleware/error.middleware.js';

export const app = express();

app.disable('x-powered-by');

// Responses hold account data: no content guessing and no caching
app.use((req, res, next) => {
  res.set({ 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store' });
  next();
});

// credentials: true lets the browser send the httpOnly auth cookie
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());

app.use('/api/v1', apiRouter);

app.use(notFound);
app.use(errorHandler);
