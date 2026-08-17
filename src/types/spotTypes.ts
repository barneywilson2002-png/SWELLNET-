export type TideScore = {
  low: number;
  mid: number;
  high: number;
};

export type BreakReliabilityProfile = {
  /** 0-10: how often the break receives workable swell. */
  swellConsistency: number;
  /** 0-10: stability of reef, point or prevailing sand-bank setup. */
  bottomStability: number;
  /** 0-10: resistance to closing out at the modelled size and direction. */
  closeoutResistance: number;
  /** 0-10: reliability across seasonal changes. */
  seasonalStability: number;
  /** Short break-specific explanation shown in scoring detail. */
  notes: string;
};

export type Spot = {
  // Basic
  name: string;
  zone: string;
  driveMinutes: number;
  location: {
    latitude: number;
    longitude: number;
  };
  provenance: {
    sourceUrl: string;
    reviewedAt: string;
    methodology: 'published-guide-derived';
  };

  // Wave
  waveType: 'beach' | 'reef' | 'point' | 'reef_beach';

  wallQuality: number;
  consistency: number;
  reliability: BreakReliabilityProfile;
  power: number;
  rideLength: number;

  raceTrackFactor: number;
  surfStyleMatch: number;
  difficulty: number;

  // Swell
  orientation: number;

  swellWindow: {
    min: number;
    ideal: number;
    max: number;
  };

  swellMagnification: number;

  wrapFactor: number;

  period: {
    min: number;
    ideal: number;
    max: number;
  };

  // Wind
  offshoreBearing: number;
  offshoreTolerance: number;

  // Tide
  tide: TideScore;

  // Existing ideal conditions
  ideal: {
    swellDirections: string[];
    offshoreWind: string[];

    minSize: number;
    maxSize: number;

    minPeriod: number;

    bestTides: string[];
  };
};
