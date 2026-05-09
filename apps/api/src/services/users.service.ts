import { prisma } from '../lib/prisma';
import { cloudinary } from '../lib/cloudinary';
import { aiService } from './ai.service';
import { AppError } from '../middleware/errorHandler';

export const usersService = {
  async getProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        sportProfiles: { include: { sport: true } },
        achievements: { include: { achievement: true } },
      },
    });
    if (!user) throw new AppError('User not found', 404);
    const { passwordHash: _, ...safe } = user;
    return safe;
  },

  async updateProfile(userId: string, data: {
    name?: string; bio?: string; latitude?: number; longitude?: number; city?: string;
  }) {
    const user = await prisma.user.update({
      where: { id: userId },
      data,
      select: { id: true, email: true, name: true, username: true, bio: true, avatarUrl: true, latitude: true, longitude: true, city: true, updatedAt: true },
    });
    return user;
  },

  async uploadAvatar(userId: string, fileBuffer: Buffer, mimeType: string) {
    const dataUri = `data:${mimeType};base64,${fileBuffer.toString('base64')}`;
    const result = await cloudinary.uploader.upload(dataUri, {
      folder: 'showup2move/avatars',
      public_id: userId,
      overwrite: true,
      transformation: [{ width: 400, height: 400, crop: 'fill', gravity: 'face' }],
    });
    await prisma.user.update({ where: { id: userId }, data: { avatarUrl: result.secure_url } });
    return result.secure_url;
  },

  async getSports(userId: string) {
    return prisma.userSport.findMany({
      where: { userId },
      include: { sport: true },
    });
  },

  async updateSports(userId: string, sports: { sportId: string; skillLevel: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' }[]) {
    await prisma.userSport.deleteMany({ where: { userId } });
    return prisma.userSport.createMany({
      data: sports.map((s) => ({ userId, sportId: s.sportId, skillLevel: s.skillLevel })),
    });
  },

  async getStats(userId: string) {
    const [matchCount, achievements] = await Promise.all([
      prisma.groupMember.count({ where: { userId, confirmStatus: 'CONFIRMED' } }),
      prisma.userAchievement.findMany({ where: { userId }, include: { achievement: true } }),
    ]);
    return { matchCount, achievements };
  },

  async analyzeBio(userId: string, bio: string) {
    return aiService.extractSportsFromBio(bio);
  },

  async analyzePhoto(userId: string, imageBase64: string) {
    return aiService.extractSportsFromPhoto(imageBase64);
  },
};
