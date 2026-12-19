import app from './app.js';
import connectDatabase from './config/database.js';
import { env, validateEnvironment } from './config/env.js';

const startServer = async () => {
  try {
    validateEnvironment();

    await connectDatabase();

    app.listen(env.port, () => {
      console.log(`Server running on port ${env.port}`);
      console.log(`Environment: ${env.nodeEnv}`);
    });
  } catch (error) {
    console.error(`Server startup failed: ${error.message}`);
    process.exitCode = 1;
  }
};

startServer();
