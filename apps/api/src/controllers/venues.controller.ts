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

  getDetails: asyncHandler(async (req: Request, res: Response) => {
    const details = await venuesService.getDetails(req.params.placeId);
    res.json(details);
  }),
};
