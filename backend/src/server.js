import { createApp } from './app.js';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';

const startServer = async () => {
  try {
    await connectDB();

    const app = createApp();
    app.listen(env.port);
  } catch {
    process.exit(1);
  }
};

startServer();
