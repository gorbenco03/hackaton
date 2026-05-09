import { Request, Response } from 'express';
import { z } from 'zod';
import { usersService } from '../services/users.service';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthRequest } from '../middleware/auth';

const updateProfileSchema = z.object({
  name: z.string().min(2).optional(),
  bio: z.string().max(500).optional(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  city: z.string().optional(),
});

const updateSportsSchema = z.object({
  sports: z.array(z.object({
    sportId: z.string(),
    skillLevel: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']),
  })),
});

export const usersController = {
  getProfile: asyncHandler(async (req: AuthRequest, res: Response) => {
    const profile = await usersService.getProfile(req.userId!);
    res.json(profile);
  }),

  updateProfile: asyncHandler(async (req: AuthRequest, res: Response) => {
    const data = updateProfileSchema.parse(req.body);
    const user = await usersService.updateProfile(req.userId!, data);
    res.json(user);
  }),

  uploadAvatar: asyncHandler(async (req: AuthRequest, res: Response) => {
    if (!req.file) { res.status(400).json({ error: 'No file uploaded' }); return; }
    const url = await usersService.uploadAvatar(req.userId!, req.file.buffer, req.file.mimetype);
    res.json({ avatarUrl: url });
  }),

  getSports: asyncHandler(async (req: AuthRequest, res: Response) => {
    const sports = await usersService.getSports(req.userId!);
    res.json(sports);
  }),

  updateSports: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { sports } = updateSportsSchema.parse(req.body);
    const result = await usersService.updateSports(req.userId!, sports);
    res.json(result);
  }),

  getStats: asyncHandler(async (req: AuthRequest, res: Response) => {
    const stats = await usersService.getStats(req.userId!);
    res.json(stats);
  }),

  getMatchHistory: asyncHandler(async (req: AuthRequest, res: Response) => {
    const matches = await usersService.getMatchHistory(req.userId!);
    res.json(matches);
  }),

  analyzeBio: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { bio } = z.object({ bio: z.string().min(10) }).parse(req.body);
    const sports = await usersService.analyzeBio(req.userId!, bio);
    res.json({ sports });
  }),

  analyzePhoto: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { imageBase64 } = z.object({ imageBase64: z.string() }).parse(req.body);
    const sports = await usersService.analyzePhoto(req.userId!, imageBase64);
    res.json({ sports });
  }),
};
