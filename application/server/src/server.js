import { createApp } from './app.js';
import { loadEnv } from './config/env.js';
import { connectDatabase, disconnectDatabase } from './db/connect.js';
import { createLogger } from './lib/logger.js';

let env;
try {
  env = loadEnv();
} catch (error) {
  console.error(error.message);
  process.exit(1);
}

const logger = createLogger(env);
const production = env.NODE_ENV === 'production';

try {
  await connectDatabase(env.MONGODB_URI, { production });
} catch (error) {
  // Log the error type only: the message can contain the connection string.
  logger.fatal({ error: error.name }, 'Database connection failed');
  process.exit(1);
}

// Development dependencies, so imported only outside production.
const docsRouter = production ? undefined : (await import('./docs/openapi.js')).createDocsRouter();

const server = createApp({ env, logger, docsRouter }).listen(env.PORT, (error) => {
  if (error) {
    logger.fatal({ err: error }, 'Server failed to start');
    process.exit(1);
  }
  logger.info(`API listening on port ${env.PORT}`);
});

function shutdown(signal) {
  logger.info(`${signal} received, shutting down`);
  setTimeout(() => process.exit(1), 10_000).unref();
  server.close(async () => {
    await disconnectDatabase();
    process.exit(0);
  });
}
process.once('SIGINT', () => shutdown('SIGINT'));
process.once('SIGTERM', () => shutdown('SIGTERM'));
