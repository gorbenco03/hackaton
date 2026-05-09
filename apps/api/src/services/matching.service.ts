import { prisma } from '../lib/prisma';
import { aiService } from './ai.service';
import { clusterByProximity } from '../utils/haversine';
import type { Server as SocketServer } from 'socket.io';

export const matchingService = {
  async runMatchingCycle(io?: SocketServer) {
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    const sports = await prisma.sport.findMany();

    for (const sport of sports) {
      await this.matchForSport(sport, today, io);
    }
  },

  async matchForSport(sport: { id: string; name: string; minPlayers: number; maxPlayers: number }, date: Date, io?: SocketServer) {
    const candidates = await prisma.user.findMany({
      where: {
        availability: { some: { date, status: 'YES' } },
        sportProfiles: { some: { sportId: sport.id } },
        groupMembers: {
          none: {
            match: { status: { in: ['FORMING', 'CONFIRMED', 'EVENT_SET'] } },
          },
        },
      },
      include: {
        sportProfiles: { include: { sport: true } },
      },
    });

    if (candidates.length < sport.minPlayers) return;

    const clusters = clusterByProximity(candidates, 15);

    for (const cluster of clusters) {
      if (cluster.length < sport.minPlayers) continue;

      const scores = await this.computeCompatibilityMatrix(cluster);
      const group = this.greedyGroupSelect(cluster, scores, sport.maxPlayers);

      if (group.length < sport.minPlayers) continue;

      const match = await this.createMatch(sport.id, group);

      // Schedule confirmation timeout (30 minutes)
      try {
        const { confirmationQueue } = await import('../jobs/queue');
        await confirmationQueue.add('confirm-timeout', { matchId: match.id }, { delay: 30 * 60 * 1000 });
      } catch {}

      if (io) {
        for (const member of group) {
          io.to(`user:${member.id}`).emit('match_found', {
            match,
            members: group.map((u) => ({ id: u.id, name: u.name, avatarUrl: u.avatarUrl })),
          });
        }
      }

      await prisma.notification.createMany({
        data: group.map((u) => ({
          userId: u.id,
          type: 'MATCH_FOUND' as const,
          title: 'Match Found!',
          body: `You've been matched for ${sport.name}! Confirm your participation.`,
          data: { matchId: match.id },
        })),
      });
    }
  },

  async computeCompatibilityMatrix(users: any[]): Promise<Map<string, Map<string, number>>> {
    const matrix = new Map<string, Map<string, number>>();
    for (let i = 0; i < users.length; i++) {
      for (let j = i + 1; j < users.length; j++) {
        const score = await aiService.computeCompatibilityScore(users[i], users[j]);
        if (!matrix.has(users[i].id)) matrix.set(users[i].id, new Map());
        if (!matrix.has(users[j].id)) matrix.set(users[j].id, new Map());
        matrix.get(users[i].id)!.set(users[j].id, score);
        matrix.get(users[j].id)!.set(users[i].id, score);
      }
    }
    return matrix;
  },

  greedyGroupSelect<T extends { id: string }>(
    users: T[],
    scores: Map<string, Map<string, number>>,
    maxSize: number
  ): T[] {
    if (users.length <= maxSize) return users;
    const group: T[] = [users[0]];
    const remaining = users.slice(1);

    while (group.length < maxSize && remaining.length > 0) {
      let bestIdx = 0;
      let bestScore = -1;

      for (let i = 0; i < remaining.length; i++) {
        const avgScore = group.reduce((sum, member) => {
          return sum + (scores.get(member.id)?.get(remaining[i].id) || 50);
        }, 0) / group.length;

        if (avgScore > bestScore) {
          bestScore = avgScore;
          bestIdx = i;
        }
      }

      group.push(remaining[bestIdx]);
      remaining.splice(bestIdx, 1);
    }

    return group;
  },

  async createMatch(sportId: string, members: { id: string }[]) {
    const match = await prisma.match.create({
      data: {
        sportId,
        members: {
          create: members.map((u) => ({ userId: u.id })),
        },
        chat: { create: {} },
      },
      include: { sport: true, members: { include: { user: true } } },
    });
    return match;
  },

  async handleConfirmationTimeout(matchId: string, io?: SocketServer) {
    const match = await prisma.match.findUnique({
      where: { id: matchId },
      include: { members: true, sport: true },
    });

    if (!match || match.status !== 'FORMING') return;

    const confirmed = match.members.filter((m) => m.confirmStatus === 'CONFIRMED');
    const declined = match.members.filter((m) => m.confirmStatus !== 'CONFIRMED');

    await prisma.groupMember.deleteMany({
      where: { matchId, confirmStatus: { not: 'CONFIRMED' } },
    });

    if (confirmed.length < match.sport.minPlayers) {
      await prisma.match.update({ where: { id: matchId }, data: { status: 'CANCELLED' } });
      if (io) io.to(`match:${matchId}`).emit('match_cancelled', { matchId });
      return;
    }

    const captainMember = confirmed[Math.floor(Math.random() * confirmed.length)];
    await prisma.groupMember.update({
      where: { id: captainMember.id },
      data: { role: 'CAPTAIN' },
    });

    const updatedMatch = await prisma.match.update({
      where: { id: matchId },
      data: { status: 'CONFIRMED', confirmedAt: new Date() },
      include: { sport: true },
    });

    // Auto-create an Event linked to this match
    try {
      const scheduledAt = new Date(Date.now() + 3 * 60 * 60 * 1000); // 3h from now as default
      await prisma.event.create({
        data: {
          title: `${updatedMatch.sport.name} · ${confirmed.length} players`,
          sportId: updatedMatch.sportId,
          matchId,
          maxPlayers: updatedMatch.sport.maxPlayers,
          status: 'CONFIRMED',
          isPublic: false,
          scheduledAt,
          createdById: captainMember.userId,
        },
      });
    } catch { /* event creation is best-effort */ }

    const chat = await prisma.chat.findUnique({ where: { matchId } });
    if (chat) {
      await prisma.message.create({
        data: {
          chatId: chat.id,
          type: 'SYSTEM',
          content: `Match confirmed! ${confirmed.length} players ready. Captain has been assigned. An event has been created — captain can set the venue and time.`,
          metadata: { captainId: captainMember.userId },
        },
      });
    }

    if (io) {
      io.to(`match:${matchId}`).emit('match_confirmed', { matchId });
      io.to(`match:${matchId}`).emit('captain_assigned', { matchId, captainId: captainMember.userId });
    }

    await prisma.notification.createMany({
      data: confirmed.map((m) => ({
        userId: m.userId,
        type: m.id === captainMember.id ? ('CAPTAIN_ASSIGNED' as const) : ('MATCH_CONFIRMED' as const),
        title: m.id === captainMember.id ? 'You are the Captain!' : 'Match Confirmed!',
        body: m.id === captainMember.id
          ? 'You have been selected as captain. Set the venue and time for the group!'
          : 'Your match is confirmed! An event has been created. Check the chat for details.',
        data: { matchId },
      })),
    });

    // Unlock achievements for all confirmed players
    try {
      const allAchievements = await prisma.achievement.findMany();

      async function unlockAchievement(userId: string, key: string) {
        const achievement = allAchievements.find(a => a.key === key);
        if (!achievement) return;
        const alreadyHas = await prisma.userAchievement.findFirst({ where: { userId, achievementId: achievement.id } });
        if (alreadyHas) return;
        await prisma.userAchievement.create({ data: { userId, achievementId: achievement.id } });
        await prisma.notification.create({
          data: {
            userId,
            type: 'MATCH_CONFIRMED' as const,
            title: `Achievement Unlocked: ${achievement.title}`,
            body: achievement.description,
            data: { achievementId: achievement.id },
          },
        });
      }

      // All confirmed players get FIRST_MATCH if they haven't had one
      for (const m of confirmed) {
        await unlockAchievement(m.userId, 'FIRST_MATCH');
      }
      // Captain gets CAPTAIN_FIRST
      await unlockAchievement(captainMember.userId, 'CAPTAIN_FIRST');
    } catch { /* achievements are best-effort */ }
  },
};
