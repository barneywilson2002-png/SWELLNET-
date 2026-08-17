import { angleDifference } from "./scoring";

export type WindQuality =
  | "Offshore"
  | "Cross-offshore"
  | "Cross-shore"
  | "Onshore";

export function classifyWind(
  windBearing: number,
  offshoreBearing: number
): WindQuality {

  const diff =
    angleDifference(
      windBearing,
      offshoreBearing
    );

  if (diff <= 35) {
    return "Offshore";
  }

  if (diff <= 70) {
    return "Cross-offshore";
  }

  if (diff <= 110) {
    return "Cross-shore";
  }

  return "Onshore";
}

export function windMultiplier(
  quality: WindQuality
): number {

  switch (quality) {

    case "Offshore":
      return 1.12;

    case "Cross-offshore":
      return 1.03;

    case "Cross-shore":
      return 0.90;

    case "Onshore":
      return 0.72;

  }

}