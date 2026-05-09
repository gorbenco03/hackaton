import axios from 'axios';
import { redis, CACHE_KEYS, CACHE_TTL } from '../lib/redis';

export const weatherService = {
  async getWeather(lat: number, lng: number) {
    const cacheKey = CACHE_KEYS.weather(lat, lng);
    const cached = await redis.get(cacheKey);
    if (cached) return JSON.parse(cached);

    const url = `https://api.openweathermap.org/data/2.5/weather`;
    const response = await axios.get(url, {
      params: {
        lat,
        lon: lng,
        appid: process.env.OPENWEATHER_API_KEY,
        units: 'metric',
      },
    });

    const data = {
      temp: response.data.main.temp,
      feelsLike: response.data.main.feels_like,
      description: response.data.weather[0].description,
      icon: response.data.weather[0].icon,
      humidity: response.data.main.humidity,
      windSpeed: response.data.wind.speed,
    };

    await redis.setex(cacheKey, CACHE_TTL.weather, JSON.stringify(data));
    return data;
  },
};
