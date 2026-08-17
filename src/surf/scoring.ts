export function clamp(
  value: number,
  min: number,
  max: number
) {
  return Math.max(
    min,
    Math.min(max, value)
  );
}

export function directionToDegrees(
  direction: string
): number {

  const map: Record<string, number> = {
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
    return Number(
      direction.replace("°", "")
    );
  }

  return map[direction] ?? 0;
}

export function angleDifference(
  a: number,
  b: number
) {

  let diff = Math.abs(a - b);

  if (diff > 180) {
    diff = 360 - diff;
  }

  return diff;
}

export function scoreAngle(
  actual: number,
  ideal: number,
  maxScore: number
) {

  const diff =
    angleDifference(
      actual,
      ideal
    );

  return Math.round(
    clamp(
      maxScore - diff / 9,
      0,
      maxScore
    )
  );
}

export function scorePeriod(
  actual: number,
  ideal: number
) {

  return Math.round(
    clamp(
      10 - Math.abs(actual - ideal),
      0,
      10
    )
  );
}

export function scoreSize(
  actual: number,
  min: number,
  max: number
) {

  if (
    actual >= min &&
    actual <= max
  ) {
    return 10;
  }

  const diff =
    actual < min
      ? min - actual
      : actual - max;

      return Math.round(
        clamp(
          10 - diff * 2,
          0,
          10
        )
      );
}