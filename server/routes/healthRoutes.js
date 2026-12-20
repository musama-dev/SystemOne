import { Router } from 'express';
import mongoose from 'mongoose';

const router = Router();

const DB_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

router.get('/', (_req, res) => {
  const dbState = DB_STATES[mongoose.connection.readyState] || 'unknown';
  res.status(200).json({
    success: true,
    message: 'System One API is running',
    data: {
      status: 'ok',
      database: dbState,
      timezone: process.env.ORG_TIMEZONE || 'Asia/Karachi',
      timestamp: new Date().toISOString(),
    },
  });
});

export default router;
