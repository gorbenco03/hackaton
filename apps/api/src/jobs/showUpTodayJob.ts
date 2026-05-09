import { Worker, Queue } from 'bullmq';
import { redis } from '../lib/redis';
import { prisma } from '../lib/prisma';

const showUpTodayQueue = new Queue('showUpToday', { connection: redis });

export function startShowUpTodayWorker(io?: any) {
  const worker = new Worker(
    'showUpToday',
    async () => {
      console.log('Running ShowUpToday daily prompt...');
      const today = new Date();
      today.setUTCHours(0, 0, 0, 0);

      const users = await prisma.user.findMany({ select: { id: true } });

      await prisma.notification.createMany({
        data: users.map((u) => ({
          userId: u.id,
          type: 'SHOW_UP_TODAY' as const,
          title: 'ShowUpToday?',
          body: 'Are you available for sports today? Tap YES to get matched!',
        })),
      });

      if (io) {
        for (const user of users) {
          io.to(`user:${user.id}`).emit('notification', {
            type: 'SHOW_UP_TODAY',
            title: 'ShowUpToday?',
            body: 'Are you available for sports today?',
          });
        }
      }
    },
    { connection: redis }
  );

  // Schedule daily at 7:00 AM UTC
  showUpTodayQueue.upsertJobScheduler(
    'show-up-today-daily',
    { pattern: '0 7 * * *' },
    { name: 'show-up-today' }
  );

  return worker;
}
