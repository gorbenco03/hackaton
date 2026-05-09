import { Router } from 'express';
import multer from 'multer';
import { usersController } from '../controllers/users.controller';
import { requireAuth } from '../middleware/auth';

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

const router = Router();
router.use(requireAuth);
router.get('/me', usersController.getProfile);
router.put('/me', usersController.updateProfile);
router.post('/me/avatar', upload.single('avatar'), usersController.uploadAvatar);
router.get('/me/sports', usersController.getSports);
router.put('/me/sports', usersController.updateSports);
router.get('/me/stats', usersController.getStats);
router.get('/me/matches', usersController.getMatchHistory);
router.post('/me/analyze-bio', usersController.analyzeBio);
router.post('/me/analyze-photo', usersController.analyzePhoto);

export default router;
