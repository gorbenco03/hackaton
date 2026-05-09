import { Server as HttpServer } from 'http';
import { Server as SocketServer } from 'socket.io';
import { verifyAccessToken } from './utils/jwt';
import { redis, CACHE_KEYS, CACHE_TTL } from './lib/redis';
import { prisma } from './lib/prisma';

export function createSocketServer(httpServer: HttpServer): SocketServer {
  const io = new SocketServer(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:5173',
      credentials: true,
    },
  });

  // Authenticate socket connections
  io.use((socket, next) => {
    try {
      const token =
        socket.handshake.auth.token ||
        socket.handshake.headers.authorization?.replace('Bearer ', '');

      if (!token) return next(new Error('Authentication required'));

      const payload = verifyAccessToken(token);
      (socket as any).userId = payload.userId;
      (socket as any).userEmail = payload.email;
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    const userId = (socket as any).userId as string;
    console.log(`Socket connected: ${socket.id} (user: ${userId})`);

    // Join personal room for direct notifications
    socket.join(`user:${userId}`);

    socket.on('join_group', ({ matchId }: { matchId: string }) => {
      socket.join(`match:${matchId}`);
    });

    socket.on('leave_group', ({ matchId }: { matchId: string }) => {
      socket.leave(`match:${matchId}`);
    });

    socket.on('send_message', async ({ matchId, content }: { matchId: string; content: string }) => {
      try {
        const chat = await prisma.chat.findUnique({ where: { matchId } });
        if (!chat) return;

        const message = await prisma.message.create({
          data: { chatId: chat.id, userId, content, type: 'TEXT' },
          include: { user: { select: { id: true, name: true, avatarUrl: true } } },
        });

        io.to(`match:${matchId}`).emit('new_message', { message });
      } catch (err) {
        console.error('Error sending message:', err);
      }
    });

    socket.on('typing_start', async ({ matchId }: { matchId: string }) => {
      await redis.setex(CACHE_KEYS.typing(matchId, userId), CACHE_TTL.typing, '1');
      socket.to(`match:${matchId}`).emit('user_typing', { userId, matchId, typing: true });
    });

    socket.on('typing_stop', ({ matchId }: { matchId: string }) => {
      redis.del(CACHE_KEYS.typing(matchId, userId));
      socket.to(`match:${matchId}`).emit('user_typing', { userId, matchId, typing: false });
    });

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: ${socket.id}`);
    });
  });

  return io;
}
