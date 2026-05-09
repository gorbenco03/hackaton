import { Request, Response } from 'express';
import { z } from 'zod';
import { availabilityService } from '../services/availability.service';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthRequest } from '../middleware/auth';

export const availabilityController = {
  setToday: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { status } = z.object({ status: z.enum(['YES', 'NO']) }).parse(req.body);
    const result = await availabilityService.setToday(req.userId!, status);
    res.json(result);
  }),

  getToday: asyncHandler(async (req: AuthRequest, res: Response) => {
    const result = await availabilityService.getToday(req.userId!);
    res.json(result);
  }),

  getWeek: asyncHandler(async (req: AuthRequest, res: Response) => {
    const result = await availabilityService.getWeek(req.userId!);
    res.json(result);
  }),

  setForDate: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { date } = req.params;
    const { status } = z.object({ status: z.enum(['YES', 'NO']) }).parse(req.body);
    const result = await availabilityService.setForDate(req.userId!, new Date(date), status);
    res.json(result);
  }),
};
