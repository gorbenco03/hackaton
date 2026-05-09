import { Request, Response } from 'express';
import { z } from 'zod';
import { venuesService } from '../services/venues.service';
import { asyncHandler } from '../utils/asyncHandler';

export const venuesController = {
  search: asyncHandler(async (req: Request, res: Response) => {
    const { query, lat, lng, sport } = z.object({
      query: z.string().optional().default(''),
      lat: z.string().transform(Number),
      lng: z.string().transform(Number),
      sport: z.string().optional().default(''),
    }).parse(req.query);
    const results = await venuesService.search(query, lat, lng, sport);
    res.json(results);
  }),

  getCustom: asyncHandler(async (_req: Request, res: Response) => {
    res.json(venuesService.getCustomVenues());
  }),

  create: asyncHandler(async (req: Request, res: Response) => {
    const data = z.object({
      name: z.string().min(1),
      address: z.string().min(1),
      sport: z.string().default(''),
      lat: z.number(),
      lng: z.number(),
      pricePerHour: z.number().optional(),
      tags: z.array(z.string()).optional(),
    }).parse(req.body);
    const venue = await venuesService.createCustom(data);
    res.status(201).json(venue);
  }),

  getDetails: asyncHandler(async (req: Request, res: Response) => {
    const details = await venuesService.getDetails(req.params.placeId);
    res.json(details);
  }),
};
