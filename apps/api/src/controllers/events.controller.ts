import { Request, Response } from 'express';
import { z } from 'zod';
import { eventsService } from '../services/events.service';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthRequest } from '../middleware/auth';

const createEventSchema = z.object({
  title: z.string().min(3),
  sportId: z.string(),
  venueName: z.string().optional(),
  venueAddress: z.string().optional(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  scheduledAt: z.string().datetime().optional().transform((v) => v ? new Date(v) : undefined),
  durationMins: z.number().int().optional(),
  maxPlayers: z.number().int().optional(),
  isPublic: z.boolean().optional(),
});

export const eventsController = {
  getNearby: asyncHandler(async (req: Request, res: Response) => {
    const { lat, lng, radius } = z.object({
      lat: z.string().transform(Number),
      lng: z.string().transform(Number),
      radius: z.string().transform(Number).optional(),
    }).parse(req.query);
    const events = await eventsService.getNearby(lat, lng, radius);
    res.json(events);
  }),

  getById: asyncHandler(async (req: Request, res: Response) => {
    const event = await eventsService.getById(req.params.id);
    res.json(event);
  }),

  create: asyncHandler(async (req: AuthRequest, res: Response) => {
    const data = createEventSchema.parse(req.body);
    const event = await eventsService.create(req.userId!, data);
    res.status(201).json(event);
  }),

  update: asyncHandler(async (req: AuthRequest, res: Response) => {
    const event = await eventsService.update(req.params.id, req.userId!, req.body);
    res.json(event);
  }),

  cancel: asyncHandler(async (req: AuthRequest, res: Response) => {
    await eventsService.cancel(req.params.id, req.userId!);
    res.json({ message: 'Event cancelled' });
  }),

  join: asyncHandler(async (req: AuthRequest, res: Response) => {
    await eventsService.join(req.params.id, req.userId!);
    res.json({ message: 'Joined' });
  }),

  leave: asyncHandler(async (req: AuthRequest, res: Response) => {
    await eventsService.leave(req.params.id, req.userId!);
    res.json({ message: 'Left' });
  }),
};
