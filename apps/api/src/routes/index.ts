import { Router } from 'express';
import authRoutes from './auth.routes';
import usersRoutes from './users.routes';
import availabilityRoutes from './availability.routes';
import matchesRoutes from './matches.routes';
import groupsRoutes from './groups.routes';
import eventsRoutes from './events.routes';
import venuesRoutes from './venues.routes';
import { prisma } from '../lib/prisma';

const router = Router();

router.use('/auth', authRoutes);
router.use('/users', usersRoutes);
router.use('/availability', availabilityRoutes);
router.use('/matches', matchesRoutes);
router.use('/groups', groupsRoutes);
router.use('/events', eventsRoutes);
router.use('/venues', venuesRoutes);

router.get('/sports', async (_req, res) => {
  const sports = await prisma.sport.findMany({ orderBy: { name: 'asc' } });
  res.json(sports);
});

router.get('/notifications', async (_req, res) => {
  res.json([]);
});

router.post('/notifications/mark-all-read', async (_req, res) => {
  res.json({ message: 'ok' });
});

export default router;
