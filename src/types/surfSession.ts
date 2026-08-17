import type { Spot } from "./spotTypes";

export type ScoreBreakdown = {
  swellDirection: number;
  swellSize: number;
  period: number;
  wind: number;
  tide: number;
  waveQuality: number;
  rideLength: number;
  style: number;
  mission: number;
};

export type SurfSession = {
  spot: Spot;
  score: number;
  ocean: DayQuality

  spot: SpotSuitability
  reasons: string[];
  board: string;
  boardReason: string;
  driveMinutes: number;
};