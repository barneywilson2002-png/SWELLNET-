import { spots } from '../data/spots';
import type { Spot } from '../types/spotTypes';
import type { LocalForecastConditions, ForecastConditions } from './dayQuality';
import type { SurfForecast } from './forecast';

type PointForecast = Omit<SurfForecast, 'conditions'> & {
  conditions: LocalForecastConditions;
};

type BuoyObservation = {
  heightM: number;
  periodSeconds?: number;
  directionDegrees?: number;
  observedAt: string;
};

type BuoyModel = {
  heightM: number;
  periodSeconds: number;
  directionDegrees: number;
};

const BUOY_NAME = 'AODN / MHL Sydney offshore buoy';
const BUOY_LATITUDE = -33.7739;
const BUOY_LONGITUDE = 151.4117;

function clamp(value: number, low: number, high: number) {
  return Math.min(high, Math.max(low, value));
}

async function getSydneyBuoyObservation(): Promise<BuoyObservation | null> {
  try {
    const response = await fetch('/api/buoy', { cache: 'no-store' });
    if (!response.ok) return null;
    const observation = (await response.json()) as BuoyObservation;
    const ageMinutes =
      (Date.now() - new Date(observation.observedAt).getTime()) / 60000;
    return Number.isFinite(observation.heightM) &&
      Number.isFinite(ageMinutes) &&
      ageMinutes >= 0 &&
      ageMinutes <= 180
      ? observation
      : null;
  } catch {
    return null;
  }
}

async function getBuoyModel(): Promise<BuoyModel | null> {
  try {
    const params = new URLSearchParams({
      latitude: String(BUOY_LATITUDE),
      longitude: String(BUOY_LONGITUDE),
      current: 'wave_height,wave_direction,wave_period',
      timezone: 'Australia/Sydney',
    });
    const response = await fetch(
      'https://marine-api.open-meteo.com/v1/marine?' + params,
      { cache: 'no-store' }
    );
    if (!response.ok) return null;
    const current = (await response.json()).current;
    const values = [
      current?.wave_height,
      current?.wave_direction,
      current?.wave_period,
    ];
    if (!values.every(Number.isFinite)) return null;
    return {
      heightM: current.wave_height,
      directionDegrees: current.wave_direction,
      periodSeconds: current.wave_period,
    };
  } catch {
    return null;
  }
}

function directionDegrees(direction: string) {
  return Number(direction.replace('°', ''));
}

function circularDelta(observed: number, modelled: number) {
  return ((observed - modelled + 540) % 360) - 180;
}

function calibrateCurrent(
  conditions: LocalForecastConditions,
  observation: BuoyObservation,
  buoyModel: BuoyModel
): LocalForecastConditions {
  const heightRatio = clamp(observation.heightM / buoyModel.heightM, 0.65, 1.35);
  const periodDelta = observation.periodSeconds
    ? clamp(observation.periodSeconds - buoyModel.periodSeconds, -2, 2)
    : 0;
  const directionDelta = Number.isFinite(observation.directionDegrees)
    ? clamp(
        circularDelta(observation.directionDegrees!, buoyModel.directionDegrees),
        -20,
        20
      )
    : 0;
  const correctedDirection =
    (directionDegrees(conditions.swellDirection) + directionDelta + 360) % 360;
  return {
    ...conditions,
    swellHeightFt:
      Math.round(conditions.swellHeightFt * heightRatio * 10) / 10,
    periodSeconds: Math.max(
      1,
      Math.round(conditions.periodSeconds + periodDelta)
    ),
    swellDirection: Math.round(correctedDirection) + '°',
    source: 'observed-calibrated',
    observationSource: BUOY_NAME,
    observationTime: observation.observedAt,
    observationAgeMinutes: Math.round(
      (Date.now() - new Date(observation.observedAt).getTime()) / 60000
    ),
  };
}

function tideState(values: number[], index: number) {
  const start = Math.floor(index / 24) * 24;
  const day = values.slice(start, start + 24).filter(Number.isFinite);
  const low = Math.min(...day);
  const high = Math.max(...day);
  const value = values[index];
  const previous = values[Math.max(0, index - 1)];
  if (!Number.isFinite(value) || !Number.isFinite(low) || !Number.isFinite(high))
    throw new Error('Marine forecast is missing tide height data');
  const ratio = high - low < 0.05 ? 0.5 : (value - low) / (high - low);
  const tidePhase = ratio < 0.33 ? 'low' : ratio > 0.67 ? 'high' : 'mid';
  const change = value - previous;
  const tideTrend =
    Math.abs(change) < 0.01 ? 'steady' : change > 0 ? 'rising' : 'falling';
  return {
    tidePhase: tidePhase as LocalForecastConditions['tidePhase'],
    tideHeightM: Number(value.toFixed(2)),
    tideTrend: tideTrend as LocalForecastConditions['tideTrend'],
  };
}

async function getPointForecast(
  spot: Spot,
  updatedAt: string
): Promise<PointForecast[]> {
  const { latitude, longitude } = spot.location;
  const query =
    'latitude=' +
    latitude +
    '&longitude=' +
    longitude +
    '&forecast_days=7&timezone=Australia%2FSydney';
  const marineUrl =
    'https://marine-api.open-meteo.com/v1/marine?' +
    query +
    '&current=wave_height,wave_direction,wave_period,sea_level_height_msl' +
    '&hourly=wave_height,wave_direction,wave_period,sea_level_height_msl';
  const weatherUrl =
    'https://api.open-meteo.com/v1/forecast?' +
    query +
    '&current=wind_speed_10m,wind_direction_10m' +
    '&daily=sunrise,sunset' +
    '&hourly=wind_speed_10m,wind_direction_10m&wind_speed_unit=kn';

  const [marineResponse, weatherResponse] = await Promise.all([
    fetch(marineUrl, { cache: 'no-store' }),
    fetch(weatherUrl, { cache: 'no-store' }),
  ]);
  if (!marineResponse.ok || !weatherResponse.ok)
    throw new Error('Unable to load forecast for ' + spot.name);

  const [marineData, weatherData] = await Promise.all([
    marineResponse.json(),
    weatherResponse.json(),
  ]);
  const seaLevels: number[] = marineData.hourly.sea_level_height_msl;
  const currentIndex = marineData.hourly.time.findIndex(
    (time: string) => time.slice(0, 13) === marineData.current.time.slice(0, 13)
  );
  if (currentIndex < 0)
    throw new Error('Unable to align tide data for ' + spot.name);

  const conditionsAt = (
    index: number,
    current = false
  ): LocalForecastConditions => {
    const marine = current
      ? marineData.current
      : {
          wave_height: marineData.hourly.wave_height[index],
          wave_direction: marineData.hourly.wave_direction[index],
          wave_period: marineData.hourly.wave_period[index],
        };
    const weather = current
      ? weatherData.current
      : {
          wind_direction_10m: weatherData.hourly.wind_direction_10m[index],
          wind_speed_10m: weatherData.hourly.wind_speed_10m[index],
        };
    const required = [
      marine.wave_height,
      marine.wave_direction,
      marine.wave_period,
      weather.wind_direction_10m,
      weather.wind_speed_10m,
    ];
    if (!required.every(Number.isFinite))
      throw new Error('Incomplete forecast values for ' + spot.name);
    return {
      swellHeightFt: Math.round(marine.wave_height * 3.28084 * 10) / 10,
      swellDirection: Math.round(marine.wave_direction) + '°',
      periodSeconds: Math.round(marine.wave_period),
      windDirection: Math.round(weather.wind_direction_10m) + '°',
      windSpeedKnots: Math.round(weather.wind_speed_10m),
      source: 'model',
      ...tideState(seaLevels, current ? currentIndex : index),
    };
  };

  const live: PointForecast = {
    date: marineData.current.time,
    updatedAt,
    confidence: 'High',
    firstLight: weatherData.daily.sunrise[0],
    lastLight: weatherData.daily.sunset[0],
    conditions: conditionsAt(currentIndex, true),
  };
  const hourly: PointForecast[] = marineData.hourly.time
    .slice(0, 168)
    .map((date: string, index: number) => {
      const day = weatherData.daily.time.indexOf(date.slice(0, 10));
      if (day < 0) throw new Error('Missing daylight data for ' + spot.name);
      return {
        date,
        updatedAt,
        confidence: 'Medium',
        firstLight: weatherData.daily.sunrise[day],
        lastLight: weatherData.daily.sunset[day],
        conditions: conditionsAt(index),
      };
    });
  return [live, ...hourly];
}

export async function getForecast(): Promise<SurfForecast[]> {
  try {
    const updatedAt = new Date().toLocaleString('en-AU', {
      weekday: 'short',
      hour: 'numeric',
      minute: '2-digit',
    });
    const [allSeries, observation, buoyModel] = await Promise.all([
      Promise.all(spots.map((spot) => getPointForecast(spot, updatedAt))),
      getSydneyBuoyObservation(),
      getBuoyModel(),
    ]);
    const base = allSeries[0];
    return base.map((forecast, index) => {
      const bySpot = Object.fromEntries(
        spots.map((spot, spotIndex) => {
          const local = allSeries[spotIndex][index];
          if (!local || local.date !== forecast.date)
            throw new Error('Forecast timelines do not align for ' + spot.name);
          const conditions =
            index === 0 && observation && buoyModel
              ? calibrateCurrent(local.conditions, observation, buoyModel)
              : local.conditions;
          return [spot.name, conditions];
        })
      );
      const baseConditions =
        index === 0 && observation && buoyModel
          ? calibrateCurrent(forecast.conditions, observation, buoyModel)
          : forecast.conditions;
      const conditions: ForecastConditions = { ...baseConditions, bySpot };
      return { ...forecast, conditions };
    });
  } catch (error) {
    console.error(error);
    return [];
  }
}
