import { Router } from 'express';
import authRoutes from './auth.routes';
import usersRoutes from './users.routes';
import availabilityRoutes from './availability.routes';
import matchesRoutes from './matches.routes';
import groupsRoutes from './groups.routes';
import eventsRoutes from './events.routes';
import venuesRoutes from './venues.routes';
import { prisma } from '../lib/prisma';
import { requireAuth, AuthRequest } from '../middleware/auth';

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

router.get('/weather', async (req, res) => {
  const lat = parseFloat(req.query.lat as string) || 44.4268;
  const lng = parseFloat(req.query.lng as string) || 26.1025;
  try {
    const { weatherService } = await import('../services/weather.service');
    const data = await weatherService.getWeather(lat, lng);
    res.json(data);
  } catch {
    res.json({ temp: 22, feelsLike: 20, description: 'partly cloudy', icon: '02d', humidity: 55, windSpeed: 3.2 });
  }
});

router.get('/notifications', requireAuth, async (req: AuthRequest, res) => {
  const notifs = await prisma.notification.findMany({
    where: { userId: req.userId },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });
  res.json(notifs.map(n => ({ ...n, isRead: !!n.readAt })));
});

router.post('/notifications/mark-all-read', requireAuth, async (req: AuthRequest, res) => {
  await prisma.notification.updateMany({
    where: { userId: req.userId, readAt: null },
    data: { readAt: new Date() },
  });
  res.json({ message: 'ok' });
});

export default router;
