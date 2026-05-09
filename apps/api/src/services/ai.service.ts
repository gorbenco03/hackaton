import { openai } from '../lib/openai';
import { redis, CACHE_KEYS, CACHE_TTL } from '../lib/redis';

const SPORTS_LIST = ['Football', 'Basketball', 'Tennis', 'Volleyball', 'Running', 'Cycling', 'Swimming', 'Badminton', 'Table Tennis', 'Rugby'];

export const aiService = {
  async extractSportsFromBio(bio: string): Promise<string[]> {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'user',
          content: `Analyze this user profile description and extract sports or physical activities mentioned.
Return ONLY a JSON array of sport names from this list: ${JSON.stringify(SPORTS_LIST)}.
If none found, return [].

Profile: "${bio}"`,
        },
      ],
      response_format: { type: 'json_object' },
      max_tokens: 200,
    });

    try {
      const content = completion.choices[0].message.content || '{"sports":[]}';
      const parsed = JSON.parse(content);
      return Array.isArray(parsed) ? parsed : (parsed.sports || []);
    } catch {
      return [];
    }
  },

  async extractSportsFromPhoto(imageBase64: string): Promise<string[]> {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: `Look at this profile photo. Identify any sports equipment, clothing, venues, or activities.
Return ONLY a JSON array of sport names from: ${JSON.stringify(SPORTS_LIST)}.
If nothing sports-related, return [].`,
            },
            { type: 'image_url', image_url: { url: imageBase64 } },
          ],
        },
      ],
      max_tokens: 200,
    });

    try {
      const content = completion.choices[0].message.content || '[]';
      return JSON.parse(content);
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

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'user',
          content: `Score sports compatibility between these two users from 0-100.
Consider: shared sports, skill level alignment, bio personality.
Return ONLY a number.

User A: ${JSON.stringify({ sports: userA.sports, bio: userA.bio })}
User B: ${JSON.stringify({ sports: userB.sports, bio: userB.bio })}`,
        },
      ],
      max_tokens: 10,
    });

    const score = parseInt(completion.choices[0].message.content?.trim() || '50', 10);
    const finalScore = isNaN(score) ? 50 : Math.min(100, Math.max(0, score));
    await redis.setex(cacheKey, CACHE_TTL.compatibility, finalScore.toString());
    return finalScore;
  },
};
