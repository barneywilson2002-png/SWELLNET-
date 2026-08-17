export function degreesToCompass(
  degrees: number
): string {

  const directions = [
    "N",
    "NNE",
    "NE",
    "ENE",
    "E",
    "ESE",
    "SE",
    "SSE",
    "S",
    "SSW",
    "SW",
    "WSW",
    "W",
    "WNW",
    "NW",
    "NNW",
  ];

  const index =
    Math.round(degrees / 22.5) % 16;

  return directions[index];
}

export function formatForecastDate(
  iso: string
) {

  const date = new Date(iso);

  return date.toLocaleDateString(
    "en-AU",
    {
      weekday: "long",
      day: "numeric",
      month: "short",
    }
  );
}

export function formatForecastTime(
  iso: string
) {

  const date = new Date(iso);

  return date.toLocaleTimeString(
    "en-AU",
    {
      hour: "numeric",
      minute: "2-digit",
    }
  );
}