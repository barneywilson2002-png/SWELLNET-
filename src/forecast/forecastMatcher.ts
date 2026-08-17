import type { Spot } from "../types/spotTypes";

type Conditions = {
  swellHeightFt: number;
  swellDirection: string;
  periodSeconds: number;
  windDirection: string;
};

function directionToDegrees(direction: string): number {

  const directions: Record<string, number> = {
    N: 0,
    NNE: 22.5,
    NE: 45,
    ENE: 67.5,
    E: 90,
    ESE: 112.5,
    SE: 135,
    SSE: 157.5,
    S: 180,
    SSW: 202.5,
    SW: 225,
    WSW: 247.5,
    W: 270,
    WNW: 292.5,
    NW: 315,
    NNW: 337.5,
  };

  if (direction.endsWith("°")) {
    return Number(direction.replace("°", ""));
  }

  return directions[direction] ?? 0;
}

function angleDifference(a: number, b: number) {

  let diff = Math.abs(a - b);

  if (diff > 180) {
    diff = 360 - diff;
  }

  return diff;
}

export function forecastMatch(
  spot: Spot,
  conditions: Conditions
) {

  let score = 0;

  //--------------------------------------------------
  // SWELL DIRECTION (20)
  //--------------------------------------------------

  const swellAngle =
    directionToDegrees(
      conditions.swellDirection
    );

  const swellDiff =
    angleDifference(
      swellAngle,
      spot.swellWindow.ideal
    );

  score += Math.max(
    0,
    20 - (swellDiff / 9)
  );

  //--------------------------------------------------
  // SWELL SIZE (10)
  //--------------------------------------------------

  if (
    conditions.swellHeightFt >= spot.ideal.minSize &&
    conditions.swellHeightFt <= spot.ideal.maxSize
  ) {
    score += 10;
  }

  //--------------------------------------------------
  // PERIOD (10)
  //--------------------------------------------------

  const periodDiff =
    Math.abs(
      conditions.periodSeconds -
      spot.period.ideal
    );

  score += Math.max(
    0,
    10 - periodDiff
  );

  //--------------------------------------------------
  // WIND (20)
  //--------------------------------------------------

  if (
    conditions.windDirection !== "Unknown"
  ) {

    const windAngle =
      directionToDegrees(
        conditions.windDirection
      );

    const windDiff =
      angleDifference(
        windAngle,
        spot.offshoreBearing
      );

    score += Math.max(
      0,
      20 - (windDiff / 4)
    );

  }

  //--------------------------------------------------
  return Math.round(Math.max(0, Math.min(100, score)));
}
