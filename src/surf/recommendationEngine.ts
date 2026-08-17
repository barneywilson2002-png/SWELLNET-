import type { Spot } from '../types/spotTypes';
import type { LocalForecastConditions } from '../forecast/dayQuality';
import type { Recommendation } from '../types/recommendation';
import { calculateSpotSuitability } from './spotSuitability';
import { rankBoards } from './quiverEngine';

export function buildRecommendation(
  spot: Spot,
  conditions: LocalForecastConditions,
  mode: any
): Recommendation {
  const suitability = calculateSpotSuitability(spot, conditions, mode);
  const ocean = {
    score: suitability.rawScore,
    breakdown: {
      wind: suitability.breakdown.wind,
      direction: suitability.breakdown.direction,
      period: suitability.breakdown.period,
      size: suitability.breakdown.size,
      tide: suitability.breakdown.tide,
    },
  };
  const score = suitability.score;
  const boards = rankBoards(spot, conditions);
  const board = boards[0];

  return {
    spot,
    conditions,
    score,
    ocean,
    suitability,
    quiver: boards,
    reasons: suitability.reasons,
    board: board.name + ' ' + board.size,
    boardScore: board.score,
    boardReason: board.reasons.join(' • '),
    driveMinutes: spot.driveMinutes,
  };
}
