import axios from 'axios';
import { redis, CACHE_KEYS, CACHE_TTL } from '../lib/redis';
import crypto from 'crypto';

const GOOGLE_PLACES_API_KEY = process.env.GOOGLE_PLACES_API_KEY;

export const venuesService = {
  async search(query: string, lat: number, lng: number, sport: string) {
    const queryHash = crypto.createHash('md5').update(`${query}:${lat}:${lng}:${sport}`).digest('hex');
    const cacheKey = CACHE_KEYS.venues(queryHash);
    const cached = await redis.get(cacheKey);
    if (cached) return JSON.parse(cached);

    const searchQuery = `${sport} ${query}`.trim();
    const url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json`;
    const response = await axios.get(url, {
      params: {
        location: `${lat},${lng}`,
        radius: 5000,
        keyword: searchQuery,
        key: GOOGLE_PLACES_API_KEY,
      },
    });

    const results = response.data.results.slice(0, 10).map((place: any) => ({
      placeId: place.place_id,
      name: place.name,
      address: place.vicinity,
      rating: place.rating,
      userRatingsTotal: place.user_ratings_total,
      location: place.geometry?.location,
      photos: place.photos?.slice(0, 1).map((p: any) => ({
        reference: p.photo_reference,
        url: `https://maps.googleapis.com/maps/api/place/photo?maxwidth=400&photoreference=${p.photo_reference}&key=${GOOGLE_PLACES_API_KEY}`,
      })),
      openNow: place.opening_hours?.open_now,
      types: place.types,
    }));

    await redis.setex(cacheKey, CACHE_TTL.venues, JSON.stringify(results));
    return results;
  },

  async getDetails(placeId: string) {
    const url = `https://maps.googleapis.com/maps/api/place/details/json`;
    const response = await axios.get(url, {
      params: {
        place_id: placeId,
        fields: 'name,formatted_address,geometry,rating,opening_hours,photos,price_level,website,formatted_phone_number',
        key: GOOGLE_PLACES_API_KEY,
      },
    });
    return response.data.result;
  },
};
