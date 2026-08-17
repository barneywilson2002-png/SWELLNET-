import { boards } from '../data/boards';
import type { Spot } from '../types/spotTypes';

type Conditions = {
  swellHeightFt: number;
  periodSeconds: number;
};

export type BoardRecommendation = {
  name: string;
  size: string;
  score: number;
  reasons: string[];
};

export function rankBoards(
  spot: Spot,
  conditions: Conditions
): BoardRecommendation[] {
  //------------------------------------
  // Wave Energy
  //------------------------------------

  const energy =
    (Math.pow(conditions.swellHeightFt, 2) * conditions.periodSeconds) / 4;

  //------------------------------------
  // Adaptive Weighting
  //------------------------------------

  let energyWeight = 40;
  let paddleWeight = 20;
  let waveTypeWeight = 20;
  let performanceWeight = 20;

  if (energy < 30) {
    // Small / weak surf

    energyWeight = 30;
    paddleWeight = 40;
    waveTypeWeight = 20;
    performanceWeight = 10;
  } else if (energy >= 50) {
    // Powerful surf

    energyWeight = 30;
    paddleWeight = 10;
    waveTypeWeight = 20;
    performanceWeight = 40;
  }

  //------------------------------------
  // Score every board
  //------------------------------------

  const ranked = boards.map((board) => {
    let score = 0;
    const reasons: string[] = [];

    //------------------------------------
    // Energy Match
    //------------------------------------

    if (energy >= board.energy.min && energy <= board.energy.max) {
      const difference = Math.abs(energy - board.energy.ideal);

      const energyScore = Math.max(0, energyWeight - difference * 0.6);

      score += energyScore;

      reasons.push('Ideal wave energy');
    }

    //------------------------------------
    // Paddle
    //------------------------------------

    const paddleScore = (board.paddle / 10) * paddleWeight;

    score += paddleScore;

    // Explain WHY high-volume boards win
    // on weaker days.

    if (energy < 30) {
      if (board.paddle >= 9) {
        reasons.push('Highest wave count today');
      } else if (board.paddle >= 7) {
        reasons.push('Good paddle advantage');
      }
    }

    //------------------------------------
    // Wave Type
    //------------------------------------

    if (board.ideal.spots.includes(spot.name)) {
      score += waveTypeWeight;

      reasons.push('Designed for this break');
    }

    //------------------------------------
    // Performance
    //------------------------------------

    const performanceScore =
      (board.performance / 10) * performanceWeight * (spot.power / 10);

    score += performanceScore;

    if (board.performance >= 9 && energy >= 50) {
      reasons.push('Thrives in powerful surf');
    }

    //------------------------------------

    return {
      name: board.name,

      size: board.size,

      score: Math.round(score),

      reasons,
    };
  });

  //------------------------------------
  // Highest score first
  //------------------------------------

  ranked.sort((a, b) => b.score - a.score);

  return ranked;
}
