import { Router } from 'express';
import { matchesController } from '../controllers/matches.controller';
import { requireAuth } from '../middleware/auth';

const router = Router();
router.use(requireAuth);
router.get('/active', matchesController.getActive);
router.get('/:id', matchesController.getById);
router.post('/:id/confirm', matchesController.confirm);
router.post('/:id/decline', matchesController.decline);
router.post('/trigger', matchesController.triggerMatching);

export default router;
