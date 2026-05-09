import { Router } from 'express';
import { eventsController } from '../controllers/events.controller';
import { requireAuth } from '../middleware/auth';

const router = Router();
router.get('/nearby', eventsController.getNearby);
router.get('/:id', eventsController.getById);
router.use(requireAuth);
router.post('/', eventsController.create);
router.put('/:id', eventsController.update);
router.delete('/:id', eventsController.cancel);
router.post('/:id/join', eventsController.join);
router.post('/:id/leave', eventsController.leave);

export default router;
