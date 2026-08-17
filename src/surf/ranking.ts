import { spots } from '../data/spots';
import type { ForecastConditions } from '../forecast/dayQuality';
import { buildRecommendation } from './recommendationEngine';

export function rankSpots(conditions: ForecastConditions, mode: any) {
  return spots
    .filter((spot) => spot.driveMinutes <= mode.maxDriveMinutes)
    .map((spot) => {
      const localConditions = conditions.bySpot[spot.name];
      if (!localConditions)
        throw new Error(
          'Forecast is missing break-specific data for ' + spot.name
        );
      return buildRecommendation(spot, localConditions, mode);
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);
}
