import Redis from 'ioredis';

export const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
});

redis.on('error', (err) => console.error('Redis error:', err));
redis.on('connect', () => console.log('Redis connected'));

// Cache helpers
export const CACHE_KEYS = {
  availability: (userId: string, date: string) => `availability:${userId}:${date}`,
  matchQueue: (sportId: string) => `match_queue:${sportId}`,
  compatibility: (uid1: string, uid2: string) => `compatibility:${[uid1, uid2].sort().join(':')}`,
  typing: (matchId: string, userId: string) => `typing:${matchId}:${userId}`,
  weather: (lat: number, lng: number) => `weather:${lat.toFixed(2)},${lng.toFixed(2)}`,
  venues: (queryHash: string) => `venues:${queryHash}`,
  session: (userId: string) => `session:${userId}`,
};

export const CACHE_TTL = {
  availability: 60 * 60 * 24,      // 24h
  matchQueue: 60 * 15,             // 15min
  compatibility: 60 * 60,          // 1h
  typing: 3,                       // 3s
  weather: 60 * 60,                // 1h
  venues: 60 * 60 * 6,             // 6h
  session: 60 * 60 * 24 * 7,       // 7d
};
