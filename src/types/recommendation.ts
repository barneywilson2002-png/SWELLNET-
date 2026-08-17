import type { Spot } from './spotTypes';
import type {
  DayQuality,
  LocalForecastConditions,
} from '../forecast/dayQuality';
import type { SpotSuitability } from '../surf/spotSuitability';

export type Recommendation = {
  spot: Spot;
  conditions: LocalForecastConditions;

  boardScore: number;

  score: number;

  ocean: DayQuality;

  suitability: SpotSuitability;

  quiver: {
    name: string;
    size: string;
    score: number;
    reasons: string[];
  }[];

  board: string;

  boardReason: string;

  driveMinutes: number;

  reasons: string[];
};
