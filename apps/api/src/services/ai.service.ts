import Anthropic from '@anthropic-ai/sdk';
import { redis, CACHE_KEYS, CACHE_TTL } from '../lib/redis';

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SPORTS_LIST = ['Football', 'Basketball', 'Tennis', 'Volleyball', 'Running', 'Cycling', 'Swimming', 'Badminton', 'Table Tennis', 'Rugby'];

export const aiService = {
  async extractSportsFromBio(bio: string): Promise<string[]> {
    try {
      const msg = await anthropic.messages.create({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 200,
        messages: [{
          role: 'user',
          content: `Analyze this user profile and extract sports or physical activities mentioned.
Return ONLY a JSON array of sport names from this list: ${JSON.stringify(SPORTS_LIST)}.
If none found, return [].
Profile: "${bio}"
Respond with only the JSON array, nothing else.`,
        }],
      });
      const content = msg.content[0].type === 'text' ? msg.content[0].text.trim() : '[]';
      const parsed = JSON.parse(content);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  async extractSportsFromPhoto(imageBase64: string): Promise<string[]> {
    try {
      const base64Data = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
      const mediaType = imageBase64.includes('png') ? 'image/png' as const : 'image/jpeg' as const;

      const msg = await anthropic.messages.create({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 200,
        messages: [{
          role: 'user',
          content: [
            { type: 'image', source: { type: 'base64', media_type: mediaType, data: base64Data } },
            { type: 'text', text: `Look at this profile photo. Identify any sports equipment, clothing, venues, or activities visible.
Return ONLY a JSON array of sport names from: ${JSON.stringify(SPORTS_LIST)}.
If nothing sports-related, return [].
Respond with only the JSON array, nothing else.` },
          ],
        }],
      });
      const content = msg.content[0].type === 'text' ? msg.content[0].text.trim() : '[]';
      const parsed = JSON.parse(content);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  async computeCompatibilityScore(
    userA: { id: string; sports: any[]; bio: string | null },
    userB: { id: string; sports: any[]; bio: string | null }
  ): Promise<number> {
    const cacheKey = CACHE_KEYS.compatibility(userA.id, userB.id);
    const cached = await redis.get(cacheKey);
    if (cached) return parseInt(cached, 10);

    try {
      const msg = await anthropic.messages.create({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 10,
        messages: [{
          role: 'user',
          content: `Score sports compatibility between these two users from 0-100.
Consider: shared sports, skill level alignment, bio personality match.
Return ONLY a number, nothing else.

User A: ${JSON.stringify({ sports: userA.sports, bio: userA.bio })}
User B: ${JSON.stringify({ sports: userB.sports, bio: userB.bio })}`,
        }],
      });
      const text = msg.content[0].type === 'text' ? msg.content[0].text.trim() : '50';
      const score = parseInt(text, 10);
      const finalScore = isNaN(score) ? 50 : Math.min(100, Math.max(0, score));
      await redis.setex(cacheKey, CACHE_TTL.compatibility, finalScore.toString());
      return finalScore;
    } catch {
      // Fallback: skill-based heuristic
      const sharedSports = (userA.sports || []).filter((sa: any) =>
        (userB.sports || []).some((sb: any) => sb.sportId === sa.sportId && sb.skillLevel === sa.skillLevel)
      ).length;
      return Math.min(100, 50 + sharedSports * 10);
    }
  },

  async generateMatchTip(sport: string, memberCount: number): Promise<string> {
    try {
      const msg = await anthropic.messages.create({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 100,
        messages: [{
          role: 'user',
          content: `Write a short energetic 1-sentence motivational tip for a group of ${memberCount} players about to play ${sport}. Be enthusiastic and direct. No emojis.`,
        }],
      });
      return msg.content[0].type === 'text' ? msg.content[0].text.trim() : '';
    } catch {
      return '';
    }
  },
};
