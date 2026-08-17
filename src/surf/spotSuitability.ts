import type { Spot } from '../types/spotTypes';
import type { LocalForecastConditions } from '../forecast/dayQuality';
import { angleDifference, clamp, directionToDegrees } from './scoring.ts';

export type SpotBreakdown = {
  wind: number;
  direction: number;
  period: number;
  size: number;
  reliability: number;
  tide: number;
};

export type SpotSuitability = {
  score: number;
  maxScore: number;
  breakdown: SpotBreakdown;
  rawScore: number;
  conditionMultiplier: number;
  reasons: string[];
};

// Evidence basis: BOM waves/swell guidance and nearshore wave physics, plus
// break-specific bathymetry guidance. The weights intentionally prioritise
// local wind, swell direction and period; no factor is counted twice.
const MAXIMUMS = {
  wind: 30,
  direction: 25,
  period: 20,
  size: 10,
  reliability: 10,
  tide: 5,
} as const;

const breakNames: Record<Spot['waveType'], string> = {
  beach: 'Sand-bank beach break',
  reef: 'Reef break',
  point: 'Point break',
  reef_beach: 'Mixed reef and sand break',
};

function linearFit(
  actual: number,
  ideal: number,
  fullWidth: number,
  zeroWidth: number
) {
  const difference = angleDifference(actual, ideal);
  if (difference <= fullWidth) return 1;
  return clamp(
    1 - (difference - fullWidth) / Math.max(1, zeroWidth - fullWidth),
    0,
    1
  );
}

function requireDirections(label: string, directions: string[]) {
  if (!directions.length)
    throw new Error(label + ' is missing required break-specific directions');
  return directions.map(directionToDegrees);
}

function windScore(spot: Spot, conditions: LocalForecastConditions) {
  if (conditions.windDirection === 'Unknown') return 0;
  const actual = directionToDegrees(conditions.windDirection);
  const offshoreBearings = requireDirections(
    spot.name + ' offshore wind profile',
    spot.ideal.offshoreWind
  );
  const difference = Math.min(
    ...offshoreBearings.map((bearing) => angleDifference(actual, bearing))
  );
  const directionFit =
    difference <= 22.5 ? 1 : clamp(1 - (difference - 22.5) / 90, 0, 1);
  const speed = conditions.windSpeedKnots;
  const speedFactor =
    speed <= 3
      ? 0.9
      : speed <= 10
      ? 1
      : speed <= 15
      ? 0.78
      : speed <= 20
      ? 0.45
      : 0.18;
  return Math.round(MAXIMUMS.wind * directionFit * speedFactor);
}

function directionScore(spot: Spot, conditions: LocalForecastConditions) {
  const actual = directionToDegrees(conditions.swellDirection);
  const idealBearings = requireDirections(
    spot.name + ' swell profile',
    spot.ideal.swellDirections
  );
  const difference = Math.min(
    ...idealBearings.map((bearing) => angleDifference(actual, bearing))
  );
  const exposureFit =
    difference <= 7.5 ? 1 : clamp(1 - (difference - 7.5) / 47.5, 0, 1);
  if (!Number.isFinite(spot.wrapFactor))
    throw new Error(spot.name + ' is missing its required wrap factor');
  const documentedWrap = clamp(0.85 + (spot.wrapFactor / 10) * 0.15, 0.85, 1);
  return Math.round(MAXIMUMS.direction * exposureFit * documentedWrap);
}

function periodScore(spot: Spot, seconds: number) {
  const profile = spot.period;
  if (
    !profile ||
    ![profile.min, profile.ideal, profile.max].every(Number.isFinite)
  )
    throw new Error(spot.name + ' is missing its required period profile');
  if (!Number.isFinite(seconds) || seconds <= 5) return 0;
  if (seconds < profile.min)
    return Math.round(
      4 * clamp((seconds - 5) / Math.max(1, profile.min - 5), 0, 1)
    );
  if (seconds <= profile.ideal)
    return Math.round(
      5 +
        15 *
          ((seconds - profile.min) / Math.max(1, profile.ideal - profile.min))
    );

  const decaySpan = Math.max(2, profile.max - profile.ideal);
  const decayRate =
    spot.waveType === 'beach'
      ? 12 / decaySpan
      : spot.waveType === 'reef_beach'
      ? 9 / decaySpan
      : 7 / decaySpan;
  return Math.round(
    clamp(MAXIMUMS.period - (seconds - profile.ideal) * decayRate, 5, 20)
  );
}

function sizeScore(spot: Spot, height: number) {
  const min = spot.ideal.minSize;
  const max = spot.ideal.maxSize;
  const ideal = min + (max - min) * 0.5;
  if (!Number.isFinite(height) || height <= 0) return 0;

  if (height < min)
    return Math.round(4 * clamp(1 - (min - height) / 1.5, 0, 1));
  if (height > max) return Math.round(4 * clamp(1 - (height - max) / 2, 0, 1));
  if (height <= ideal)
    return Math.round(4 + 6 * ((height - min) / Math.max(0.5, ideal - min)));
  return Math.round(10 - 6 * ((height - ideal) / Math.max(0.5, max - ideal)));
}

function reliabilityScore(spot: Spot) {
  const profile = spot.reliability;
  const fields = [
    profile?.swellConsistency,
    profile?.bottomStability,
    profile?.closeoutResistance,
    profile?.seasonalStability,
  ];

  if (
    fields.some((value) => !Number.isFinite(value) || value! < 0 || value! > 10)
  ) {
    throw new Error(
      `${spot.name} needs a complete 0-10 break reliability profile`
    );
  }

  const weightedReliability =
    profile.swellConsistency * 0.35 +
    profile.bottomStability * 0.3 +
    profile.closeoutResistance * 0.2 +
    profile.seasonalStability * 0.15;

  return Math.round(
    MAXIMUMS.reliability * clamp(weightedReliability / 10, 0, 1)
  );
}

function tideScore(spot: Spot, conditions: LocalForecastConditions) {
  const phase = conditions.tidePhase;
  if (!phase) throw new Error('Forecast is missing an observed tide phase');
  const value = spot.tide[phase];
  if (!Number.isFinite(value))
    throw new Error(spot.name + ' is missing its required tide profile');
  return Math.round(MAXIMUMS.tide * clamp(value / 10, 0, 1));
}

export function calculateSpotSuitability(
  spot: Spot,
  conditions: LocalForecastConditions,
  _mode: any
): SpotSuitability {
  const breakdown: SpotBreakdown = {
    wind: windScore(spot, conditions),
    direction: directionScore(spot, conditions),
    period: periodScore(spot, conditions.periodSeconds),
    size: sizeScore(spot, conditions.swellHeightFt),
    reliability: reliabilityScore(spot),
    tide: tideScore(spot, conditions),
  };

  const reasons: string[] = [];
  const breakName = breakNames[spot.waveType] ?? 'Break';

  if (breakdown.wind >= 24)
    reasons.push('Clean offshore or cross-offshore wind');
  else if (breakdown.wind <= 9)
    reasons.push('Onshore or strong wind will reduce wave quality');

  if (breakdown.direction >= 20)
    reasons.push('Swell direction is well aligned with this break');
  else if (breakdown.direction <= 9)
    reasons.push('Swell is poorly aligned or shadowed');

  if (breakdown.period >= 16)
    reasons.push(
      spot.waveType === 'beach'
        ? 'Swell period suits the sand-bank profile'
        : 'Swell period should wrap and organise well over the bottom'
    );
  else if (breakdown.period <= 8)
    reasons.push('Swell period is marginal for this break');

  reasons.push(
    breakName +
      ' reliability ' +
      breakdown.reliability +
      '/' +
      MAXIMUMS.reliability +
      ' · ' +
      spot.reliability.notes
  );

  if (conditions.tidePhase)
    reasons.push(
      conditions.tidePhase[0].toUpperCase() +
        conditions.tidePhase.slice(1) +
        ' tide fit ' +
        breakdown.tide +
        '/' +
        MAXIMUMS.tide
    );

  const rawScore = Object.values(breakdown).reduce(
    (total, value) => total + value,
    0
  );
  const windFit = breakdown.wind / MAXIMUMS.wind;
  const directionFit = breakdown.direction / MAXIMUMS.direction;
  const periodFit = breakdown.period / MAXIMUMS.period;
  const sizeFit = breakdown.size / MAXIMUMS.size;
  const coreFit =
    Math.pow(windFit, 0.45) *
    Math.pow(directionFit, 0.25) *
    Math.pow(periodFit, 0.2) *
    Math.pow(sizeFit, 0.1);
  const conditionMultiplier = Number((0.5 + 0.5 * coreFit).toFixed(2));
  const unconstrainedScore = Math.round(rawScore * conditionMultiplier);
  const windCeiling =
    breakdown.wind >= 24
      ? 100
      : breakdown.wind >= 17
      ? 89
      : breakdown.wind >= 10
      ? 64
      : breakdown.wind >= 5
      ? 45
      : 32;
  const exceptionalBonus =
    breakdown.wind >= 27 &&
    breakdown.direction >= 23 &&
    breakdown.period >= 18 &&
    breakdown.size >= 8
      ? 5
      : 0;
  const score = Math.min(unconstrainedScore + exceptionalBonus, windCeiling);

  reasons.push(
    'Wind-led core multiplier ' +
      conditionMultiplier.toFixed(2) +
      '× (45% wind, 25% direction, 20% period, 10% size)'
  );
  if (exceptionalBonus > 0)
    reasons.push('Exceptional alignment bonus +' + exceptionalBonus);
  if (score < unconstrainedScore + exceptionalBonus)
    reasons.push('Wind quality caps this session at ' + windCeiling + '/100');

  return {
    score,
    maxScore: 100,
    breakdown,
    rawScore,
    conditionMultiplier,
    reasons,
  };
}
