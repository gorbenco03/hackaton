import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { matchingService } from '../services/matching.service';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthRequest } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';
import { confirmationQueue } from '../jobs/queue';

export const matchesController = {
  getActive: asyncHandler(async (req: AuthRequest, res: Response) => {
    const member = await prisma.groupMember.findFirst({
      where: {
        userId: req.userId,
        match: { status: { in: ['FORMING', 'CONFIRMED', 'EVENT_SET'] } },
      },
      include: {
        match: {
          include: {
            sport: true,
            members: { include: { user: { select: { id: true, name: true, avatarUrl: true } } } },
            event: true,
          },
        },
      },
    });
    res.json(member?.match || null);
  }),

  getById: asyncHandler(async (req: AuthRequest, res: Response) => {
    const match = await prisma.match.findUnique({
      where: { id: req.params.id },
      include: {
        sport: true,
        members: { include: { user: { select: { id: true, name: true, avatarUrl: true } } } },
        event: true,
        chat: true,
      },
    });
    if (!match) throw new AppError('Match not found', 404);
    res.json(match);
  }),

  confirm: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const member = await prisma.groupMember.findUnique({
      where: { matchId_userId: { matchId: id, userId: req.userId! } },
    });
    if (!member) throw new AppError('Not a member of this match', 403);

    await prisma.groupMember.update({
      where: { id: member.id },
      data: { confirmStatus: 'CONFIRMED', confirmedAt: new Date() },
    });

    res.json({ message: 'Confirmed' });
  }),

  decline: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    await prisma.groupMember.updateMany({
      where: { matchId: id, userId: req.userId },
      data: { confirmStatus: 'DECLINED' },
    });
    res.json({ message: 'Declined' });
  }),

  triggerMatching: asyncHandler(async (req: AuthRequest, res: Response) => {
    if (process.env.NODE_ENV === 'production') throw new AppError('Not available in production', 403);
    await matchingService.runMatchingCycle();
    res.json({ message: 'Matching cycle triggered' });
  }),
};
