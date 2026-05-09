import { Router } from 'express';
import { venuesController } from '../controllers/venues.controller';

const router = Router();
router.get('/search', venuesController.search);
router.get('/:placeId', venuesController.getDetails);

export default router;
