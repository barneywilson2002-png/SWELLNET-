import type { LocalForecastConditions, DayQuality } from './dayQuality';
import { directionToDegrees } from '../surf/scoring';

export function calculateDayQuality(
  conditions: LocalForecastConditions
): DayQuality {
  let wind = 0;
  let period = 0;
  let size = 0;

  // Broad incoming-ocean context only. The recommendation score is calculated
  // per break so wind alignment, swell direction and bottom type are not duplicated.
  if (conditions.windDirection !== 'Unknown') {
    const windBearing = directionToDegrees(conditions.windDirection);
    const speed = conditions.windSpeedKnots;
    const broadlyOffshore = windBearing >= 225 && windBearing <= 315;
    if (broadlyOffshore)
      wind = speed <= 3 ? 34 : speed <= 10 ? 40 : speed <= 15 ? 30 : 16;
    else wind = speed <= 3 ? 24 : speed <= 8 ? 14 : speed <= 14 ? 7 : 0;
  }

  if (conditions.periodSeconds >= 14) period = 35;
  else if (conditions.periodSeconds >= 12) period = 31;
  else if (conditions.periodSeconds >= 10) period = 26;
  else if (conditions.periodSeconds >= 8) period = 19;
  else period = 9;

  if (conditions.swellHeightFt >= 3 && conditions.swellHeightFt <= 6) size = 25;
  else if (conditions.swellHeightFt >= 2) size = 20;
  else if (conditions.swellHeightFt >= 1) size = 12;
  else if (conditions.swellHeightFt > 6) size = 16;
  else size = 5;

  return {
    score: wind + period + size,
    breakdown: { wind, direction: 0, period, size, tide: 0 },
  };
}
