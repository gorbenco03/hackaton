import { Worker } from 'bullmq';
import { redis } from '../lib/redis';
import { matchingService } from '../services/matching.service';
import { matchingQueue } from './queue';

export function startMatchingWorker(io?: any) {
  const worker = new Worker(
    'matching',
    async (job) => {
      console.log('Running matching cycle...');
      await matchingService.runMatchingCycle(io);
    },
    { connection: redis }
  );

  worker.on('completed', (job) => console.log(`Matching job ${job.id} completed`));
  worker.on('failed', (job, err) => console.error(`Matching job ${job?.id} failed:`, err));

  // Schedule repeating job every 15 minutes
  matchingQueue.upsertJobScheduler('matching-cron', { every: 15 * 60 * 1000 }, { name: 'run-matching' });

  return worker;
}
