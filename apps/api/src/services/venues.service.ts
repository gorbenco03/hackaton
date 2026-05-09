import axios from 'axios';
import { redis, CACHE_KEYS, CACHE_TTL } from '../lib/redis';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

const GOOGLE_PLACES_API_KEY = process.env.GOOGLE_PLACES_API_KEY;
const CUSTOM_VENUES_FILE = path.join(__dirname, '../../custom-venues.json');

function readCustomVenues(): any[] {
  try {
    if (!fs.existsSync(CUSTOM_VENUES_FILE)) return [];
    return JSON.parse(fs.readFileSync(CUSTOM_VENUES_FILE, 'utf-8'));
  } catch {
    return [];
  }
}

function writeCustomVenues(venues: any[]) {
  fs.writeFileSync(CUSTOM_VENUES_FILE, JSON.stringify(venues, null, 2));
}

export const venuesService = {
  async createCustom(data: { name: string; address: string; sport: string; lat: number; lng: number; pricePerHour?: number; tags?: string[] }) {
    const venues = readCustomVenues();
    const venue = {
      placeId: `custom_${Date.now()}`,
      name: data.name,
      address: data.address,
      sport: data.sport,
      location: { lat: data.lat, lng: data.lng },
      rating: 4.0,
      openNow: true,
      types: ['custom_venue'],
      pricePerHour: data.pricePerHour || null,
      tags: data.tags || [],
      isCustom: true,
    };
    venues.push(venue);
    writeCustomVenues(venues);
    return venue;
  },

  getCustomVenues() {
    return readCustomVenues();
  },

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

    // Merge custom venues at the top
    const custom = readCustomVenues().filter(v =>
      !sport || v.sport.toLowerCase() === sport.toLowerCase() || v.sport === ''
    );

    const combined = [...custom, ...results];
    await redis.setex(cacheKey, CACHE_TTL.venues, JSON.stringify(results));
    return combined;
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
