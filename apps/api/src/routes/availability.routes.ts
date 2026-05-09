import { Router } from 'express';
import { availabilityController } from '../controllers/availability.controller';
import { requireAuth } from '../middleware/auth';

const router = Router();
router.use(requireAuth);
router.post('/today', availabilityController.setToday);
router.get('/today', availabilityController.getToday);
router.get('/week', availabilityController.getWeek);
router.put('/:date', availabilityController.setForDate);

export default router;
