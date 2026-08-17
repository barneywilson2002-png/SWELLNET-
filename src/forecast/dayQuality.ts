export type ForecastSource = 'observed-calibrated' | 'model';

export type LocalForecastConditions = {
  swellHeightFt: number;
  swellDirection: string;
  periodSeconds: number;
  windDirection: string;
  windSpeedKnots: number;
  tidePhase: 'low' | 'mid' | 'high';
  tideHeightM: number;
  tideTrend: 'rising' | 'falling' | 'steady';
  source: ForecastSource;
  observationSource?: string;
  observationTime?: string;
  observationAgeMinutes?: number;
};

export type ForecastConditions = LocalForecastConditions & {
  bySpot: Record<string, LocalForecastConditions>;
};

export type DayQuality = {
  score: number;
  breakdown: {
    wind: number;
    direction: number;
    period: number;
    size: number;
    tide: number;
  };
};
