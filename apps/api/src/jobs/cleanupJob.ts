import { Worker, Queue } from 'bullmq';
import { redis } from '../lib/redis';
import { prisma } from '../lib/prisma';

const cleanupQueue = new Queue('cleanup', { connection: redis });

export function startCleanupWorker() {
  const worker = new Worker(
    'cleanup',
    async () => {
      console.log('Running cleanup job...');
      const yesterday = new Date();
      yesterday.setUTCDate(yesterday.getUTCDate() - 1);

      // Expire old PENDING availability
      await prisma.availability.updateMany({
        where: { expiresAt: { lt: new Date() }, status: 'PENDING' },
        data: { status: 'NO' },
      });

      // Archive old completed matches (mark for archival — simplified)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      console.log('Cleanup complete');
    },
    { connection: redis }
  );

  // Schedule daily at 3:00 AM UTC
  cleanupQueue.upsertJobScheduler(
    'cleanup-daily',
    { pattern: '0 3 * * *' },
    { name: 'cleanup' }
  );

  return worker;
}
