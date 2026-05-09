import { prisma } from '../lib/prisma';
import { AppError } from '../middleware/errorHandler';

export const groupsService = {
  async getChat(matchId: string, page: number = 1, limit: number = 50) {
    const chat = await prisma.chat.findUnique({ where: { matchId } });
    if (!chat) throw new AppError('Chat not found', 404);

    const [messages, total] = await Promise.all([
      prisma.message.findMany({
        where: { chatId: chat.id },
        include: { user: { select: { id: true, name: true, avatarUrl: true } } },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.message.count({ where: { chatId: chat.id } }),
    ]);

    return { messages: messages.reverse(), total, page, limit };
  },

  async sendMessage(matchId: string, userId: string, content: string) {
    const chat = await prisma.chat.findUnique({ where: { matchId } });
    if (!chat) throw new AppError('Chat not found', 404);

    const isMember = await prisma.groupMember.findUnique({
      where: { matchId_userId: { matchId, userId } },
    });
    if (!isMember) throw new AppError('Not a member of this group', 403);

    return prisma.message.create({
      data: { chatId: chat.id, userId, content, type: 'TEXT' },
      include: { user: { select: { id: true, name: true, avatarUrl: true } } },
    });
  },

  async getMembers(matchId: string) {
    return prisma.groupMember.findMany({
      where: { matchId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            username: true,
            avatarUrl: true,
            bio: true,
            sportProfiles: { include: { sport: true } },
          },
        },
      },
    });
  },

  async getPolls(matchId: string) {
    const polls = await prisma.poll.findMany({
      where: { matchId },
      include: { votes: true },
      orderBy: { id: 'desc' },
    });
    return polls.map((poll) => {
      const options = poll.options as string[];
      const votes = options.map((_: string, idx: number) =>
        poll.votes.filter((v) => v.optionIndex === idx).length
      );
      return { ...poll, options, votes };
    });
  },

  async createPoll(matchId: string, userId: string, data: {
    type: 'VENUE' | 'TIME' | 'CUSTOM';
    question: string;
    options: string[];
    closesAt?: Date;
  }) {
    const member = await prisma.groupMember.findFirst({
      where: { matchId, userId },
    });
    if (!member) throw new AppError('Only match members can create polls', 403);

    const chat = await prisma.chat.findUnique({ where: { matchId } });

    const [poll] = await Promise.all([
      prisma.poll.create({
        data: { matchId, ...data },
        include: { votes: true },
      }),
      chat && prisma.message.create({
        data: {
          chatId: chat.id,
          type: 'POLL',
          content: `Poll: ${data.question}`,
          metadata: { pollId: 'pending' },
        },
      }),
    ]);

    return poll;
  },

  async vote(pollId: string, userId: string, optionIndex: number) {
    const poll = await prisma.poll.findUnique({ where: { id: pollId } });
    if (!poll) throw new AppError('Poll not found', 404);
    if (poll.resolved) throw new AppError('Poll already resolved', 400);

    const vote = await prisma.pollVote.upsert({
      where: { pollId_userId: { pollId, userId } },
      update: { optionIndex },
      create: { pollId, userId, optionIndex },
    });

    const allMembers = await prisma.groupMember.count({ where: { matchId: poll.matchId, confirmStatus: 'CONFIRMED' } });
    const votes = await prisma.pollVote.findMany({ where: { pollId } });

    if (votes.length >= allMembers) {
      const tally: Record<number, number> = {};
      votes.forEach((v) => { tally[v.optionIndex] = (tally[v.optionIndex] || 0) + 1; });
      const winner = Object.entries(tally).sort((a, b) => b[1] - a[1])[0][0];
      await prisma.poll.update({ where: { id: pollId }, data: { resolved: true, winnerId: winner } });
      return { vote, resolved: true, winner };
    }

    return { vote, resolved: false };
  },
};
