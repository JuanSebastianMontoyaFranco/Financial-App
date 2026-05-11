import app from './app';
import env from './config/env';
import logger from './config/logger';
import { connectDatabase } from './database/sequelize';

const start = async () => {
  try {
    await connectDatabase();
    app.listen(env.port, () => {
      logger.log(`Server running on port ${env.port}`);
    });
  } catch (error) {
    logger.error('Failed to start server', { error });
    process.exit(1);
  }
};

start();
