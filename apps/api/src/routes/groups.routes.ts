import { Router } from 'express';
import { groupsController } from '../controllers/groups.controller';
import { requireAuth } from '../middleware/auth';

const router = Router();
router.use(requireAuth);
router.get('/:matchId/chat', groupsController.getChat);
router.post('/:matchId/chat', groupsController.sendMessage);
router.get('/:matchId/members', groupsController.getMembers);
router.get('/:matchId/polls', groupsController.getPolls);
router.post('/:matchId/polls', groupsController.createPoll);
router.post('/:matchId/polls/:pollId/vote', groupsController.vote);

export default router;
