import { prisma } from '../lib/prisma';
import { haversineKm } from '../utils/haversine';
import { AppError } from '../middleware/errorHandler';

export const eventsService = {
  async getNearby(lat: number, lng: number, radiusKm: number = 20) {
    const events = await prisma.event.findMany({
      where: { isPublic: true, status: { in: ['PENDING', 'CONFIRMED'] } },
      include: {
        sport: true,
        createdBy: { select: { id: true, name: true, avatarUrl: true } },
        participants: true,
      },
    });

    const withCoords = events
      .filter((e) => e.latitude != null && e.longitude != null)
      .map((e) => ({
        ...e,
        distanceKm: haversineKm(lat, lng, e.latitude!, e.longitude!),
      }))
      .filter((e) => e.distanceKm <= radiusKm)
      .sort((a, b) => a.distanceKm - b.distanceKm);

    // Also include events without coordinates so UI is never empty
    const withoutCoords = events
      .filter((e) => e.latitude == null || e.longitude == null)
      .map((e) => ({ ...e, distanceKm: null }));

    return [...withCoords, ...withoutCoords];
  },

  async getById(id: string) {
    const event = await prisma.event.findUnique({
      where: { id },
      include: {
        sport: true,
        createdBy: { select: { id: true, name: true, avatarUrl: true } },
        match: { include: { members: { include: { user: { select: { id: true, name: true, avatarUrl: true } } } } } },
        participants: { include: { user: { select: { id: true, name: true, avatarUrl: true } } }, orderBy: { joinedAt: 'asc' } },
      },
    });
    if (!event) throw new AppError('Event not found', 404);
    return event;
  },

  async create(userId: string, data: {
    title: string;
    sportId: string;
    venueName?: string;
    venueAddress?: string;
    latitude?: number;
    longitude?: number;
    scheduledAt?: Date;
    durationMins?: number;
    maxPlayers?: number;
    isPublic?: boolean;
  }) {
    return prisma.event.create({
      data: { ...data, createdById: userId },
      include: { sport: true },
    });
  },

  async update(id: string, userId: string, data: Partial<{
    title: string; venueName: string; venueAddress: string;
    latitude: number; longitude: number; scheduledAt: Date;
    durationMins: number; maxPlayers: number; isPublic: boolean; status: 'PENDING' | 'CONFIRMED' | 'CANCELLED';
  }>) {
    const event = await prisma.event.findUnique({ where: { id } });
    if (!event) throw new AppError('Event not found', 404);
    if (event.createdById !== userId) throw new AppError('Not authorized', 403);
    return prisma.event.update({ where: { id }, data });
  },

  async cancel(id: string, userId: string) {
    const event = await prisma.event.findUnique({ where: { id } });
    if (!event) throw new AppError('Event not found', 404);
    if (event.createdById !== userId) throw new AppError('Not authorized', 403);
    return prisma.event.update({ where: { id }, data: { status: 'CANCELLED' } });
  },

  async join(eventId: string, userId: string) {
    const event = await prisma.event.findUnique({
      where: { id: eventId },
      include: { participants: true },
    });
    if (!event) throw new AppError('Event not found', 404);
    if (event.status === 'CANCELLED') throw new AppError('Event is cancelled', 400);
    if (event.maxPlayers && event.participants.length >= event.maxPlayers) {
      throw new AppError('Event is full', 400);
    }
    return prisma.eventParticipant.upsert({
      where: { eventId_userId: { eventId, userId } },
      update: {},
      create: { eventId, userId },
    });
  },

  async leave(eventId: string, userId: string) {
    await prisma.eventParticipant.deleteMany({ where: { eventId, userId } });
  },
};
