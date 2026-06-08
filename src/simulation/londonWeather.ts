/**
 * London weather simulator — pure client-side.
 * Generates realistic London June summer climate data.
 *
 * London June 2026 characteristics:
 *   Temp: 15-22°C daily, peak at 14:00
 *   Sunrise: 04:30 / Sunset: 21:15
 *   Max light: ~80,000 lux (clear), ~25,000 lux (overcast)
 *   Humidity: 50-70%
 */

import type { LondonWeather } from '@/types';

export class LondonWeatherSimulator {
  private sunriseHour = 4.5;
  private sunsetHour = 21.25;
  private tempMin = 15.0;
  private tempMax = 22.0;
  private maxLuxClear = 80000;
  private cloudiness = 0.5;
  private lastCloudDay = -1;
  private baseHumidity = 60;
  private baseWind = 10;

  /** Get weather for a given timestamp (defaults to now) */
  getConditions(now: Date = new Date()): LondonWeather {
    const hour = now.getHours() + now.getMinutes() / 60;
    const dayOfYear = this.dayOfYear(now);

    // Update cloudiness once per simulated day
    if (dayOfYear !== this.lastCloudDay) {
      this.cloudiness = Math.max(0, Math.min(1, this.gaussian(0.5, 0.15)));
      this.lastCloudDay = dayOfYear;
    }

    // Temperature: sinusoidal, peak at 14:00
    let temp = this.tempMin + (this.tempMax - this.tempMin) *
      (0.5 + 0.5 * Math.sin(Math.PI * (hour - 6) / 12 - Math.PI / 2));
    temp += this.gaussian(0, 0.5);
    temp = Math.round(Math.max(10, Math.min(30, temp)) * 10) / 10;

    // Light: bell curve between sunrise and sunset
    let light = 0;
    if (hour >= this.sunriseHour && hour <= this.sunsetHour) {
      const progress = (hour - this.sunriseHour) / (this.sunsetHour - this.sunriseHour);
      const maxLux = this.maxLuxClear * (1 - this.cloudiness * 0.7);
      light = maxLux * Math.sin(Math.PI * progress);
    }
    light = Math.round(Math.max(0, light));

    // Humidity: inverse to temperature
    let humidity = this.baseHumidity - (temp - this.tempMin) * 2;
    humidity += this.gaussian(0, 3);
    humidity = Math.round(Math.max(40, Math.min(90, humidity)) * 10) / 10;

    // Wind
    const wind = Math.round(Math.max(0, this.baseWind + this.gaussian(0, 2)) * 10) / 10;

    // Condition
    let condition: LondonWeather['condition'];
    if (this.cloudiness < 0.3) condition = 'sunny';
    else if (this.cloudiness < 0.6) condition = 'cloudy';
    else if (this.cloudiness < 0.8) condition = 'overcast';
    else condition = 'rain';

    return { temperature: temp, humidity, light_lux: light, wind_speed: wind, condition, sunrise: '04:30', sunset: '21:15' };
  }

  /** Get sun position info */
  getSunPosition(now: Date = new Date()) {
    const hour = now.getHours() + now.getMinutes() / 60;
    const isDaylight = hour >= this.sunriseHour && hour <= this.sunsetHour;
    const dayLength = this.sunsetHour - this.sunriseHour;
    return { isDaylight, sunrise: '04:30', sunset: '21:15', dayLengthHours: Math.round(dayLength * 10) / 10 };
  }

  // Simple Box-Muller-ish normal distribution
  private gaussian(mean: number, std: number): number {
    const u = 1 - Math.random();
    const v = Math.random();
    return mean + std * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }

  private dayOfYear(d: Date): number {
    const start = new Date(d.getFullYear(), 0, 0);
    return Math.floor((d.getTime() - start.getTime()) / 86400000);
  }
}

/** Singleton instance */
export const weatherSim = new LondonWeatherSimulator();
