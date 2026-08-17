import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

type Observation = {
  heightM: number;
  periodSeconds?: number;
  directionDegrees?: number;
  observedAt: string;
  source: string;
};

let cache: Observation | null = null;
let cacheUntil = 0;

function numberFrom(row: Record<string, unknown>, names: string[]) {
  for (const name of names) {
    const key = Object.keys(row).find(
      (candidate) => candidate.toLowerCase() === name.toLowerCase()
    );
    const value = key ? Number(row[key]) : NaN;
    if (Number.isFinite(value) && value > -999) return value;
  }
}

function textFrom(row: Record<string, unknown>, names: string[]) {
  for (const name of names) {
    const key = Object.keys(row).find(
      (candidate) => candidate.toLowerCase() === name.toLowerCase()
    );
    if (key && row[key] != null) return String(row[key]);
  }
}

function buoyProxy(): Plugin {
  return {
    name: 'buoy-proxy',
    configureServer(server) {
      server.middlewares.use('/api/buoy', async (_request, response) => {
        response.setHeader('Content-Type', 'application/json');
        response.setHeader('Cache-Control', 'public, max-age=300');

        if (cache && Date.now() < cacheUntil) {
          response.end(JSON.stringify(cache));
          return;
        }

        const params = new URLSearchParams({
          service: 'WFS',
          version: '1.0.0',
          request: 'GetFeature',
          typeName: 'aodn:aodn_wave_nrt_v2_timeseries_data',
          outputFormat: 'application/json',
          CQL_FILTER: "site_code='WAVESYD'",
          maxFeatures: '100',
        });

        try {
          const upstream = await fetch(
            'https://geoserver-123.aodn.org.au/geoserver/ows?' + params,
            { signal: AbortSignal.timeout(10000) }
          );
          const body = await upstream.text();
          if (!upstream.ok || !body.trim().startsWith('{')) {
            throw new Error('AODN WFS did not return JSON');
          }

          const data = JSON.parse(body);
          const rows = (data.features ?? [])
            .map((feature: { properties?: Record<string, unknown> }) =>
              feature.properties
            )
            .filter(Boolean) as Record<string, unknown>[];
          const latest = rows
            .map((row) => ({
              row,
              time: textFrom(row, ['time', 'TIME', 'datetime']),
            }))
            .filter((item) => item.time)
            .sort(
              (a, b) =>
                new Date(b.time!).getTime() - new Date(a.time!).getTime()
            )[0];
          if (!latest) throw new Error('No Sydney buoy observation returned');

          const heightM = numberFrom(latest.row, [
            'WHTH',
            'significant_wave_height',
            'sea_surface_wave_significant_height',
          ]);
          const ageMinutes =
            (Date.now() - new Date(latest.time!).getTime()) / 60000;
          if (
            !heightM ||
            !Number.isFinite(ageMinutes) ||
            ageMinutes < 0 ||
            ageMinutes > 180
          ) {
            throw new Error('Sydney buoy observation is missing or stale');
          }

          cache = {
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
            observedAt: latest.time!,
            source: 'AODN / MHL Sydney offshore buoy',
          };
          cacheUntil = Date.now() + 10 * 60 * 1000;
          response.statusCode = 200;
          response.end(JSON.stringify(cache));
        } catch (error) {
          response.statusCode = 503;
          response.end(
            JSON.stringify({
              error: 'Buoy observation unavailable',
              detail: error instanceof Error ? error.message : 'Unknown error',
            })
          );
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), buoyProxy()],
});
