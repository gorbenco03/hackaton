import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { matchingService } from '../services/matching.service';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthRequest } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';
import { confirmationQueue } from '../jobs/queue';
import { getIo } from '../lib/io';

let matchingRunning = false;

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
            members: { include: { user: { select: { id: true, name: true, avatarUrl: true, latitude: true, longitude: true, city: true } } } },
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
        members: { include: { user: { select: { id: true, name: true, avatarUrl: true, latitude: true, longitude: true, city: true } } } },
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

    // Check if all members have confirmed — if so, process immediately
    const match = await prisma.match.findUnique({
      where: { id },
      include: { members: true, sport: true },
    });
    if (match && match.status === 'FORMING') {
      const allMembers = match.members;
      const confirmedCount = allMembers.filter(m => m.confirmStatus === 'CONFIRMED').length;
      const pendingCount = allMembers.filter(m => m.confirmStatus === 'PENDING').length;
      // Process immediately if all have responded or enough have confirmed
      if (pendingCount === 0 || confirmedCount >= match.sport.minPlayers) {
        await matchingService.handleConfirmationTimeout(id, getIo() ?? undefined);
      }
    }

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
    if (matchingRunning) { res.json({ message: 'Matching already running, please wait' }); return; }
    matchingRunning = true;
    try {
      await matchingService.runMatchingCycle(getIo() ?? undefined);
      res.json({ message: 'Matching cycle triggered' });
    } finally {
      matchingRunning = false;
    }
  }),
};
