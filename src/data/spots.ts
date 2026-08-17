import type { Spot } from './spotTypes';

export const spots: Spot[] = [
  {
    name: 'Bondi',
    zone: 'Eastern Suburbs',
    driveMinutes: 8,
    location: { latitude: -33.8915, longitude: 151.2767 },
    provenance: {
      sourceUrl:
        'https://www.surfline.com/surf-report/bondi-beach/5842041f4e65fad6a7708bf8/spot-guide',
      reviewedAt: '2026-08-17',
      methodology: 'published-guide-derived',
    },
    waveType: 'beach',

    wallQuality: 5,
    consistency: 8,
    reliability: {
      swellConsistency: 8,
      bottomStability: 4,
      closeoutResistance: 4,
      seasonalStability: 5,
      notes:
        'Consistent exposure, but shifting sand banks and crowd-shaped peaks reduce repeatability.',
    },
    power: 7,
    rideLength: 4,
    raceTrackFactor: 2,
    surfStyleMatch: 4,
    difficulty: 1,
    orientation: 95,

    swellWindow: {
      min: 80,
      ideal: 110,
      max: 150,
    },

    swellMagnification: 0.9,

    wrapFactor: 3,

    period: {
      min: 8,
      ideal: 10,
      max: 14,
    },

    offshoreBearing: 270,

    offshoreTolerance: 35,

    tide: {
      low: 6,
      mid: 8,
      high: 7,
    },
    ideal: {
      swellDirections: ['E', 'ESE', 'SE'],
      offshoreWind: ['W', 'NW'],
      minSize: 2,
      maxSize: 6,
      minPeriod: 9,
      bestTides: ['mid', 'high'],
    },
  },

  {
    name: 'Bronte',
    zone: 'Eastern Suburbs',
    driveMinutes: 7,
    location: { latitude: -33.9036, longitude: 151.2685 },
    provenance: {
      sourceUrl:
        'https://www.surfline.com/surf-report/bronte-beach/584204204e65fad6a77093ef/spot-guide',
      reviewedAt: '2026-08-17',
      methodology: 'published-guide-derived',
    },
    waveType: 'reef_beach',

    wallQuality: 7,
    consistency: 7,
    reliability: {
      swellConsistency: 7,
      bottomStability: 7,
      closeoutResistance: 7,
      seasonalStability: 7,
      notes:
        'Reef and beach interaction gives more stable shape than an open beach bank.',
    },
    power: 6,
    rideLength: 6,
    raceTrackFactor: 5,
    surfStyleMatch: 6,
    difficulty: 2,
    orientation: 105,

    swellWindow: {
      min: 90,
      ideal: 120,
      max: 155,
    },

    swellMagnification: 1.0,

    wrapFactor: 5,

    period: {
      min: 9,
      ideal: 11,
      max: 15,
    },

    offshoreBearing: 285,

    offshoreTolerance: 30,

    tide: {
      low: 4,
      mid: 10,
      high: 7,
    },
    ideal: {
      swellDirections: ['E', 'ESE', 'SE'],
      offshoreWind: ['W', 'NW'],
      minSize: 2,
      maxSize: 5,
      minPeriod: 10,
      bestTides: ['mid'],
    },
  },

  {
    name: 'Tamarama',
    zone: 'Eastern Suburbs',
    driveMinutes: 8,
    location: { latitude: -33.8984, longitude: 151.2711 },
    provenance: {
      sourceUrl:
        'https://www.surfline.com/surf-report/tamarama-beach/584204204e65fad6a77093eb/spot-guide',
      reviewedAt: '2026-08-17',
      methodology: 'published-guide-derived',
    },
    waveType: 'reef_beach',

    wallQuality: 7,
    consistency: 6,
    reliability: {
      swellConsistency: 6,
      bottomStability: 7,
      closeoutResistance: 6,
      seasonalStability: 6,
      notes:
        'Defined reef edges help shape, though the small bay can become fast or closey.',
    },
    power: 7,
    rideLength: 6,
    raceTrackFactor: 5,
    surfStyleMatch: 6,
    difficulty: 2,
    orientation: 110,

    swellWindow: {
      min: 100,
      ideal: 130,
      max: 165,
    },

    swellMagnification: 1.1,

    wrapFactor: 6,

    period: {
      min: 10,
      ideal: 12,
      max: 16,
    },

    offshoreBearing: 290,

    offshoreTolerance: 30,

    tide: {
      low: 3,
      mid: 10,
      high: 7,
    },
    ideal: {
      swellDirections: ['SE', 'ESE'],
      offshoreWind: ['W', 'NW'],
      minSize: 2,
      maxSize: 5,
      minPeriod: 10,
      bestTides: ['mid'],
    },
  },

  {
    name: 'Maroubra',
    zone: 'Eastern Suburbs',
    driveMinutes: 17,
    location: { latitude: -33.9506, longitude: 151.2561 },
    provenance: {
      sourceUrl:
        'https://www.surfline.com/surf-report/maroubra/5842041f4e65fad6a7708bf5/spot-guide',
      reviewedAt: '2026-08-17',
      methodology: 'published-guide-derived',
    },
    waveType: 'beach',

    wallQuality: 6,
    consistency: 8,
    reliability: {
      swellConsistency: 8,
      bottomStability: 5,
      closeoutResistance: 6,
      seasonalStability: 6,
      notes:
        'Reliable swell exposure with variable banks; protected ends can improve shape.',
    },
    power: 8,
    rideLength: 5,
    raceTrackFactor: 3,
    surfStyleMatch: 5,
    difficulty: 2,
    orientation: 105,
    swellWindow: { min: 75, ideal: 105, max: 150 },
    swellMagnification: 1,
    wrapFactor: 4,
    period: { min: 8, ideal: 11, max: 15 },
    offshoreBearing: 285,
    offshoreTolerance: 35,
    tide: { low: 8, mid: 9, high: 6 },

    ideal: {
      swellDirections: ['E', 'SE', 'SSE'],
      offshoreWind: ['W', 'NW'],
      minSize: 3,
      maxSize: 8,
      minPeriod: 10,
      bestTides: ['mid', 'low'],
    },
  },

  {
    name: 'Cronulla Point',
    zone: 'Cronulla',
    driveMinutes: 47,
    location: { latitude: -34.0582, longitude: 151.1553 },
    provenance: {
      sourceUrl:
        'https://www.surfline.com/surf-report/cronulla-point/584204204e65fad6a77093fe',
      reviewedAt: '2026-08-17',
      methodology: 'published-guide-derived',
    },
    waveType: 'point',

    wallQuality: 10,
    consistency: 9,
    reliability: {
      swellConsistency: 9,
      bottomStability: 9,
      closeoutResistance: 9,
      seasonalStability: 8,
      notes:
        'Fixed point geometry delivers repeatable lines when direction, size and tide align.',
    },
    power: 7,
    rideLength: 10,
    raceTrackFactor: 10,
    surfStyleMatch: 10,
    difficulty: 3,
    orientation: 125,

    swellWindow: {
      min: 110,
      ideal: 145,
      max: 180,
    },

    swellMagnification: 1.25,

    wrapFactor: 10,

    period: {
      min: 11,
      ideal: 14,
      max: 18,
    },

    offshoreBearing: 315,

    offshoreTolerance: 35,

    tide: {
      low: 3,
      mid: 10,
      high: 6,
    },
    ideal: {
      swellDirections: ['SE', 'SSE', 'ESE'],
      offshoreWind: ['W', 'NW', 'N'],
      minSize: 3,
      maxSize: 8,
      minPeriod: 12,
      bestTides: ['mid'],
    },
  },

  {
    name: 'Sandshoes Reef',
    zone: 'Cronulla',
    driveMinutes: 42,
    location: { latitude: -34.0348, longitude: 151.2096 },
    provenance: {
      sourceUrl:
        'https://www.wannasurf.com/spot/Australia_Pacific/Australia/NSW/Sydney_South/sandshoes/',
      reviewedAt: '2026-08-17',
      methodology: 'published-guide-derived',
    },
    waveType: 'reef',

    wallQuality: 9,
    consistency: 7,
    reliability: {
      swellConsistency: 7,
      bottomStability: 9,
      closeoutResistance: 8,
      seasonalStability: 7,
      notes:
        'Fixed reef bathymetry improves repeatability, with a narrower usable condition window.',
    },
    power: 7,
    rideLength: 8,
    raceTrackFactor: 8,
    surfStyleMatch: 9,
    difficulty: 3,
    orientation: 120,

    swellWindow: {
      min: 105,
      ideal: 140,
      max: 170,
    },

    swellMagnification: 1.3,

    wrapFactor: 10,

    period: {
      min: 11,
      ideal: 14,
      max: 18,
    },

    offshoreBearing: 300,

    offshoreTolerance: 30,

    tide: {
      low: 4,
      mid: 10,
      high: 6,
    },
    ideal: {
      swellDirections: ['SE', 'ESE', 'E'],
      offshoreWind: ['W', 'NW'],
      minSize: 3,
      maxSize: 7,
      minPeriod: 12,
      bestTides: ['mid', 'high'],
    },
  },

  {
    name: 'Long Reef',
    zone: 'Northern Beaches',
    driveMinutes: 46,
    location: { latitude: -33.7398, longitude: 151.3106 },
    provenance: {
      sourceUrl:
        'https://www.surfline.com/surf-report/long-reef/584204204e65fad6a77093de/spot-guide',
      reviewedAt: '2026-08-17',
      methodology: 'published-guide-derived',
    },
    waveType: 'reef',

    wallQuality: 9,
    consistency: 8,
    reliability: {
      swellConsistency: 8,
      bottomStability: 8,
      closeoutResistance: 8,
      seasonalStability: 7,
      notes:
        'Reef platform produces dependable shape across its preferred swell window.',
    },
    power: 8,
    rideLength: 8,
    raceTrackFactor: 8,
    surfStyleMatch: 8,
    difficulty: 3,
    orientation: 100,
    swellWindow: { min: 75, ideal: 110, max: 155 },
    swellMagnification: 1.1,
    wrapFactor: 7,
    period: { min: 9, ideal: 12, max: 16 },
    offshoreBearing: 285,
    offshoreTolerance: 35,
    tide: { low: 5, mid: 9, high: 8 },

    ideal: {
      swellDirections: ['E', 'SE', 'SSE'],
      offshoreWind: ['W', 'NW'],
      minSize: 3,
      maxSize: 8,
      minPeriod: 12,
      bestTides: ['mid'],
    },
  },

  {
    name: 'The Alley',
    zone: 'Cronulla',
    driveMinutes: 48,
    location: { latitude: -34.0516, longitude: 151.1578 },
    provenance: {
      sourceUrl:
        'https://www.surfline.com/surf-report/the-alley/584204204e65fad6a77093fd/spot-guide',
      reviewedAt: '2026-08-17',
      methodology: 'published-guide-derived',
    },
    waveType: 'reef_beach',

    wallQuality: 7,
    consistency: 7,
    reliability: {
      swellConsistency: 7,
      bottomStability: 7,
      closeoutResistance: 7,
      seasonalStability: 6,
      notes:
        'Reef influence stabilises the take-off while adjacent sand remains variable.',
    },
    power: 6,
    rideLength: 6,
    raceTrackFactor: 5,
    surfStyleMatch: 6,
    difficulty: 2,
    orientation: 115,
    swellWindow: { min: 90, ideal: 125, max: 160 },
    swellMagnification: 1.05,
    wrapFactor: 6,
    period: { min: 9, ideal: 12, max: 16 },
    offshoreBearing: 285,
    offshoreTolerance: 35,
    tide: { low: 5, mid: 9, high: 8 },

    ideal: {
      swellDirections: ['SE', 'ESE'],
      offshoreWind: ['W', 'NW'],
      minSize: 2,
      maxSize: 6,
      minPeriod: 10,
      bestTides: ['mid'],
    },
  },

  {
    name: 'Elouera',
    zone: 'Cronulla',
    driveMinutes: 49,
    location: { latitude: -34.0454, longitude: 151.1596 },
    provenance: {
      sourceUrl: 'https://www.surf-forecast.com/breaks/Elouera_Cronulla',
      reviewedAt: '2026-08-17',
      methodology: 'published-guide-derived',
    },
    waveType: 'beach',

    wallQuality: 6,
    consistency: 8,
    reliability: {
      swellConsistency: 8,
      bottomStability: 5,
      closeoutResistance: 6,
      seasonalStability: 6,
      notes:
        'Good exposure, with session quality still dependent on the current sand-bank setup.',
    },
    power: 8,
    rideLength: 5,
    raceTrackFactor: 3,
    surfStyleMatch: 5,
    difficulty: 2,
    orientation: 110,
    swellWindow: { min: 85, ideal: 120, max: 160 },
    swellMagnification: 1.05,
    wrapFactor: 5,
    period: { min: 9, ideal: 12, max: 16 },
    offshoreBearing: 285,
    offshoreTolerance: 35,
    tide: { low: 8, mid: 9, high: 6 },

    ideal: {
      swellDirections: ['SE', 'ESE', 'SSE'],
      offshoreWind: ['W', 'NW'],
      minSize: 3,
      maxSize: 8,
      minPeriod: 10,
      bestTides: ['mid', 'low'],
    },
  },

  {
    name: 'Wanda',
    zone: 'Cronulla',
    driveMinutes: 51,
    location: { latitude: -34.0382, longitude: 151.1631 },
    provenance: {
      sourceUrl:
        'https://www.surfline.com/surf-reports-forecasts-cams/australia/new-south-wales/sutherland-shire/cronulla/2169956',
      reviewedAt: '2026-08-17',
      methodology: 'published-guide-derived',
    },
    waveType: 'beach',

    wallQuality: 5,
    consistency: 8,
    reliability: {
      swellConsistency: 8,
      bottomStability: 5,
      closeoutResistance: 5,
      seasonalStability: 6,
      notes:
        'Open exposure is consistent, but bank movement and closeouts reduce predictability.',
    },
    power: 7,
    rideLength: 5,
    raceTrackFactor: 2,
    surfStyleMatch: 4,
    difficulty: 1,
    orientation: 105,
    swellWindow: { min: 80, ideal: 115, max: 155 },
    swellMagnification: 1.1,
    wrapFactor: 4,
    period: { min: 9, ideal: 12, max: 16 },
    offshoreBearing: 285,
    offshoreTolerance: 35,
    tide: { low: 8, mid: 9, high: 6 },

    ideal: {
      swellDirections: ['SE', 'ESE', 'S'],
      offshoreWind: ['W', 'NW'],
      minSize: 2,
      maxSize: 7,
      minPeriod: 9,
      bestTides: ['mid', 'low'],
    },
  },

  {
    name: 'Greenhills',
    zone: 'Cronulla',
    driveMinutes: 52,
    location: { latitude: -34.0298, longitude: 151.1668 },
    provenance: {
      sourceUrl:
        'https://www.surfline.com/surf-reports-forecasts-cams/australia/new-south-wales/sutherland-shire/cronulla/2169956',
      reviewedAt: '2026-08-17',
      methodology: 'published-guide-derived',
    },
    waveType: 'beach',

    wallQuality: 7,
    consistency: 7,
    reliability: {
      swellConsistency: 7,
      bottomStability: 5,
      closeoutResistance: 5,
      seasonalStability: 6,
      notes:
        'Open-beach consistency is tempered by shifting banks and closeout risk.',
    },
    power: 8,
    rideLength: 6,
    raceTrackFactor: 4,
    surfStyleMatch: 6,
    difficulty: 2,
    orientation: 100,
    swellWindow: { min: 75, ideal: 110, max: 150 },
    swellMagnification: 1.05,
    wrapFactor: 4,
    period: { min: 9, ideal: 12, max: 16 },
    offshoreBearing: 285,
    offshoreTolerance: 35,
    tide: { low: 8, mid: 9, high: 6 },

    ideal: {
      swellDirections: ['SE', 'SSE'],
      offshoreWind: ['W', 'NW'],
      minSize: 3,
      maxSize: 8,
      minPeriod: 10,
      bestTides: ['mid'],
    },
  },

  {
    name: 'Dee Why Point',
    zone: 'Northern Beaches',
    driveMinutes: 39,
    location: { latitude: -33.7552, longitude: 151.3009 },
    provenance: {
      sourceUrl:
        'https://www.surfline.com/surf-report/dee-why/5842041f4e65fad6a7708bfa',
      reviewedAt: '2026-08-17',
      methodology: 'published-guide-derived',
    },
    waveType: 'point',

    wallQuality: 9,
    consistency: 8,
    reliability: {
      swellConsistency: 8,
      bottomStability: 9,
      closeoutResistance: 9,
      seasonalStability: 8,
      notes:
        'Fixed point and reef geometry creates highly repeatable lines in its preferred window.',
    },
    power: 7,
    rideLength: 9,
    raceTrackFactor: 8,
    surfStyleMatch: 9,
    difficulty: 3,
    orientation: 115,

    swellWindow: {
      min: 95,
      ideal: 130,
      max: 165,
    },

    swellMagnification: 1.15,

    wrapFactor: 9,

    period: {
      min: 10,
      ideal: 14,
      max: 18,
    },

    offshoreBearing: 295,

    offshoreTolerance: 30,

    tide: {
      low: 4,
      mid: 10,
      high: 7,
    },
    ideal: {
      swellDirections: ['E', 'SE'],
      offshoreWind: ['W', 'NW'],
      minSize: 3,
      maxSize: 7,
      minPeriod: 12,
      bestTides: ['mid', 'high'],
    },
  },

  {
    name: 'Narrabeen',
    zone: 'Northern Beaches',
    driveMinutes: 44,
    location: { latitude: -33.7087, longitude: 151.3035 },
    provenance: {
      sourceUrl:
        'https://www.surfline.com/surf-report/narrabeen/5842041f4e65fad6a7708bfc/spot-guide',
      reviewedAt: '2026-08-17',
      methodology: 'published-guide-derived',
    },
    waveType: 'beach',

    wallQuality: 7,
    consistency: 8,
    reliability: {
      swellConsistency: 8,
      bottomStability: 6,
      closeoutResistance: 8,
      seasonalStability: 7,
      notes:
        'Strong exposure and established bank patterns improve shape, though sand still changes.',
    },
    power: 7,
    rideLength: 6,
    raceTrackFactor: 4,
    surfStyleMatch: 6,
    difficulty: 2,
    orientation: 85,
    swellWindow: { min: 45, ideal: 80, max: 135 },
    swellMagnification: 1.1,
    wrapFactor: 6,
    period: { min: 9, ideal: 12, max: 16 },
    offshoreBearing: 270,
    offshoreTolerance: 45,
    tide: { low: 9, mid: 9, high: 5 },

    ideal: {
      swellDirections: ['E', 'SE', 'NE'],
      offshoreWind: ['NW', 'W', 'SW'],
      minSize: 2,
      maxSize: 8,
      minPeriod: 10,
      bestTides: ['mid'],
    },
  },
];

export function validateSpotCatalogue(catalogue: Spot[]) {
  const names = new Set<string>();
  catalogue.forEach((spot) => {
    if (names.has(spot.name)) throw new Error('Duplicate break: ' + spot.name);
    names.add(spot.name);
    const requiredNumbers = [
      spot.location.latitude,
      spot.location.longitude,
      spot.orientation,
      spot.swellWindow.min,
      spot.swellWindow.ideal,
      spot.swellWindow.max,
      spot.swellMagnification,
      spot.wrapFactor,
      spot.period.min,
      spot.period.ideal,
      spot.period.max,
      spot.offshoreBearing,
      spot.offshoreTolerance,
      spot.tide.low,
      spot.tide.mid,
      spot.tide.high,
    ];
    if (!requiredNumbers.every(Number.isFinite))
      throw new Error(spot.name + ' has an incomplete numeric profile');
    if (
      !spot.ideal.swellDirections.length ||
      !spot.ideal.offshoreWind.length ||
      !spot.provenance.sourceUrl ||
      !spot.provenance.reviewedAt
    )
      throw new Error(
        spot.name + ' has incomplete directional or provenance data'
      );
    if (
      !(
        spot.swellWindow.min < spot.swellWindow.ideal &&
        spot.swellWindow.ideal < spot.swellWindow.max
      ) ||
      !(
        spot.period.min < spot.period.ideal &&
        spot.period.ideal < spot.period.max
      )
    )
      throw new Error(spot.name + ' has invalid ordered ranges');
  });
  return catalogue;
}

validateSpotCatalogue(spots);
