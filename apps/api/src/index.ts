import 'dotenv/config';
import http from 'http';
import { createApp } from './app';
import { createSocketServer } from './socket';
import { startMatchingWorker } from './jobs/matchingJob';
import { startConfirmationWorker } from './jobs/confirmationJob';
import { startShowUpTodayWorker } from './jobs/showUpTodayJob';
import { startCleanupWorker } from './jobs/cleanupJob';
import { prisma } from './lib/prisma';
import { setIo } from './lib/io';

const PORT = process.env.PORT || 3001;

async function main() {
  const app = createApp();
  const httpServer = http.createServer(app);
  const io = createSocketServer(httpServer);
  setIo(io);

  // Start background workers
  startMatchingWorker(io);
  startConfirmationWorker(io);
  startShowUpTodayWorker(io);
  startCleanupWorker();

  httpServer.listen(PORT, () => {
    console.log(`ShowUp2Move API running on port ${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  });

  // Graceful shutdown
  const shutdown = async () => {
    console.log('Shutting down...');
    await prisma.$disconnect();
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch(console.error);
