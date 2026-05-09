import { Router } from 'express';
import { venuesController } from '../controllers/venues.controller';
import { requireAuth } from '../middleware/auth';

const router = Router();
router.get('/search', venuesController.search);
router.get('/custom', venuesController.getCustom);
router.post('/', requireAuth, venuesController.create);
router.get('/:placeId', venuesController.getDetails);

export default router;
