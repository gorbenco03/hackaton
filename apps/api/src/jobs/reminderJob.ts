import { Worker, Queue } from 'bullmq';
import { redis } from '../lib/redis';
import { prisma } from '../lib/prisma';

const reminderQueue = new Queue('reminder', { connection: redis });

export function startReminderWorker(io?: any) {
  const worker = new Worker(
    'reminder',
    async (job) => {
      const { eventId } = job.data;
      console.log(`Sending reminders for event ${eventId}`);

      const event = await prisma.event.findUnique({
        where: { id: eventId },
        include: {
          match: { include: { members: true } },
          sport: true,
        },
      });

      if (!event || event.status === 'CANCELLED') return;

      const members = event.match?.members || [];

      await prisma.notification.createMany({
        data: members.map((m) => ({
          userId: m.userId,
          type: 'EVENT_REMINDER' as const,
          title: 'Event Reminder',
          body: `Your ${event.sport.name} event starts in 1 hour at ${event.venueName || 'TBD'}!`,
          data: { eventId: event.id },
        })),
      });

      if (io) {
        for (const member of members) {
          io.to(`user:${member.userId}`).emit('notification', {
            type: 'EVENT_REMINDER',
            title: 'Event Reminder',
            body: `Your ${event.sport.name} event starts soon!`,
            data: { eventId: event.id },
          });
        }
      }
    },
    { connection: redis }
  );

  worker.on('completed', (job) => console.log(`Reminder job ${job.id} completed`));
  worker.on('failed', (job, err) => console.error(`Reminder job ${job?.id} failed:`, err));

  return worker;
}

export { reminderQueue };
