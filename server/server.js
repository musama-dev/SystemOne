import 'dotenv/config';
import { connectDB } from './config/db.js';
import { createApp } from './app.js';

const PORT = process.env.PORT || 5000;

async function start() {
  if (!process.env.SESSION_SECRET) {
    console.error('[Config] SESSION_SECRET is required in server/.env');
    process.exit(1);
  }

  const conn = await connectDB(process.env.MONGO_URI);
  console.log(`[DB] Connected to MongoDB: ${conn.name}`);

  const app = createApp({ mongoClient: conn.getClient() });
  app.listen(PORT, () => {
    console.log(`[API] System One server listening on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('[Startup Failed]', err.message);
  process.exit(1);
});
