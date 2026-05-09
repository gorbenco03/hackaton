import { Queue } from 'bullmq';
import { redis } from '../lib/redis';

const connection = redis;

export const matchingQueue = new Queue('matching', { connection });
export const confirmationQueue = new Queue('confirmation', { connection });
export const notificationQueue = new Queue('notification', { connection });
export const cleanupQueue = new Queue('cleanup', { connection });

export const queues = { matchingQueue, confirmationQueue, notificationQueue, cleanupQueue };
