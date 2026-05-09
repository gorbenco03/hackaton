import { Request, Response } from 'express';
import { z } from 'zod';
import { groupsService } from '../services/groups.service';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthRequest } from '../middleware/auth';

export const groupsController = {
  getChat: asyncHandler(async (req: AuthRequest, res: Response) => {
    const page = parseInt(req.query.page as string || '1');
    const limit = parseInt(req.query.limit as string || '50');
    const result = await groupsService.getChat(req.params.matchId, page, limit);
    res.json(result);
  }),

  sendMessage: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { content } = z.object({ content: z.string().min(1).max(1000) }).parse(req.body);
    const message = await groupsService.sendMessage(req.params.matchId, req.userId!, content);
    res.status(201).json(message);
  }),

  getMembers: asyncHandler(async (req: Request, res: Response) => {
    const members = await groupsService.getMembers(req.params.matchId);
    res.json(members);
  }),

  getPolls: asyncHandler(async (req: Request, res: Response) => {
    const polls = await groupsService.getPolls(req.params.matchId);
    res.json(polls);
  }),

  createPoll: asyncHandler(async (req: AuthRequest, res: Response) => {
    const data = z.object({
      type: z.enum(['VENUE', 'TIME', 'CUSTOM']),
      question: z.string().min(5),
      options: z.array(z.string()).min(2).max(6),
      closesAt: z.string().datetime().optional().transform((v) => v ? new Date(v) : undefined),
    }).parse(req.body);
    const poll = await groupsService.createPoll(req.params.matchId, req.userId!, data);
    res.status(201).json(poll);
  }),

  vote: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { optionIndex } = z.object({ optionIndex: z.number().int().min(0) }).parse(req.body);
    const result = await groupsService.vote(req.params.pollId, req.userId!, optionIndex);
    res.json(result);
  }),
};
