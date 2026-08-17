import type { ForecastConditions } from './dayQuality';

export type SurfForecast = {
  date: string;
  updatedAt: string;
  confidence: 'High' | 'Medium' | 'Low';
  firstLight?: string;
  lastLight?: string;
  conditions: ForecastConditions;
};
