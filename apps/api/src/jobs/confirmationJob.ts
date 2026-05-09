import { Worker } from 'bullmq';
import { redis } from '../lib/redis';
import { matchingService } from '../services/matching.service';

export function startConfirmationWorker(io?: any) {
  const worker = new Worker(
    'confirmation',
    async (job) => {
      const { matchId } = job.data;
      console.log(`Processing confirmation timeout for match ${matchId}`);
      await matchingService.handleConfirmationTimeout(matchId, io);
    },
    { connection: redis }
  );

  worker.on('completed', (job) => console.log(`Confirmation job ${job.id} completed`));
  worker.on('failed', (job, err) => console.error(`Confirmation job ${job?.id} failed:`, err));

  return worker;
}
