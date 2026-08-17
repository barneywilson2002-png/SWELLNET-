let cachedObservation = null;
let cacheExpiresAt = 0;

function splitCsvLine(line) {
  const values = [];
  let value = '';
  let quoted = false;
  for (let index = 0; index < line.length; index += 1) {
    const character = line[index];
    if (character === '"' && line[index + 1] === '"') {
      value += '"';
      index += 1;
    } else if (character === '"') {
      quoted = !quoted;
    } else if (character === ',' && !quoted) {
      values.push(value);
      value = '';
    } else {
      value += character;
    }
  }
  values.push(value);
  return values;
}

function parseCsv(text) {
  const lines = text.trim().split(/\r?\n/);
  if (lines.length < 2) return [];
  const headers = splitCsvLine(lines[0]);
  return lines.slice(1).map((line) => {
    const values = splitCsvLine(line);
    return Object.fromEntries(
      headers.map((header, index) => [header, values[index]])
    );
  });
}

function numberFrom(row, names) {
  for (const name of names) {
    const key = Object.keys(row).find(
      (candidate) => candidate.toLowerCase() === name.toLowerCase()
    );
    const value = key ? Number(row[key]) : NaN;
    if (Number.isFinite(value) && value > -999) return value;
  }
}

function textFrom(row, names) {
  for (const name of names) {
    const key = Object.keys(row).find(
      (candidate) => candidate.toLowerCase() === name.toLowerCase()
    );
    if (key && row[key] != null) return String(row[key]);
  }
}

export default async function handler(request, response) {
  if (request.method !== 'GET') {
    response.setHeader('Allow', 'GET');
    return response.status(405).json({ error: 'Method not allowed' });
  }

  response.setHeader(
    'Cache-Control',
    'public, s-maxage=600, stale-while-revalidate=1800'
  );

  if (cachedObservation && Date.now() < cacheExpiresAt) {
    return response.status(200).json(cachedObservation);
  }

  const params = new URLSearchParams({
    service: 'WFS',
    version: '1.0.0',
    request: 'GetFeature',
    typeName: 'aodn:aodn_wave_nrt_v2_timeseries_data',
    outputFormat: 'csv',
    CQL_FILTER: "site_code='WAVESYD'",
    maxFeatures: '100',
  });

  try {
    const upstream = await fetch(
      'http://geoserver-123.aodn.org.au/geoserver/ows?' + params,
      { signal: AbortSignal.timeout(12000) }
    );
    const body = await upstream.text();
    if (!upstream.ok) throw new Error('AODN returned ' + upstream.status);

    const rows = parseCsv(body);
    const latest = rows
      .map((row) => ({
        row,
        time: textFrom(row, ['time', 'TIME', 'datetime']),
      }))
      .filter((item) => item.time)
      .sort(
        (a, b) => new Date(b.time).getTime() - new Date(a.time).getTime()
      )[0];
    if (!latest) throw new Error('No Sydney buoy observation returned');

    const heightM = numberFrom(latest.row, [
      'WHTH',
      'significant_wave_height',
      'sea_surface_wave_significant_height',
    ]);
    const ageMinutes =
      (Date.now() - new Date(latest.time).getTime()) / 60000;
    if (
      !heightM ||
      !Number.isFinite(ageMinutes) ||
      ageMinutes < 0 ||
      ageMinutes > 180
    ) {
      throw new Error('Sydney buoy observation is missing or stale');
    }

    cachedObservation = {
      heightM,
      periodSeconds: numberFrom(latest.row, [
        'WPPE',
        'WPMH',
        'peak_wave_period',
        'wave_period',
      ]),
      directionDegrees: numberFrom(latest.row, [
        'WPDI',
        'WDIR',
        'wave_direction',
      ]),
      observedAt: latest.time,
      source: 'AODN / MHL Sydney offshore buoy',
    };
    cacheExpiresAt = Date.now() + 10 * 60 * 1000;
    return response.status(200).json(cachedObservation);
  } catch (error) {
    return response.status(503).json({
      error: 'Buoy observation unavailable',
      detail: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}
