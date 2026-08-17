import './App.css';
import { useEffect, useMemo, useState } from 'react';
import DebugPanel from './components/DebugPanel';
import { rankSpots } from './surf/ranking';
import { classifyWind } from './surf/wind';
import { directionToDegrees } from './surf/scoring';
import { missionModes } from './surf/missionMode';
import { qualityLabel, qualityStars, qualityTone } from './surf/quality';
import { getForecast } from './forecast/forecastService';
import type { SurfForecast } from './forecast/forecast';
import {
  degreesToCompass,
  formatForecastDate,
  formatForecastTime,
} from './forecast/display';

type MissionMode = typeof missionModes.beforeWork;
type WindowCandidate = {
  forecast: SurfForecast;
  session: ReturnType<typeof rankSpots>[number];
  rankings: ReturnType<typeof rankSpots>;
};

const surflineSpotUrls: Record<string, string> = {
  Bondi:
    'https://www.surfline.com/surf-report/bondi-beach/5842041f4e65fad6a7708bf8',
  Bronte:
    'https://www.surfline.com/surf-report/bronte-beach/584204204e65fad6a77093ef',
  Tamarama:
    'https://www.surfline.com/surf-report/tamarama-beach/584204204e65fad6a77093eb',
  'Cronulla Point':
    'https://www.surfline.com/surf-report/cronulla-point/584204204e65fad6a77093fe',
  'Dee Why Point':
    'https://www.surfline.com/surf-report/dee-why/5842041f4e65fad6a7708bfa',
  Maroubra:
    'https://www.surfline.com/surf-report/maroubra/5842041f4e65fad6a7708bf5',
  'Sandshoes Reef':
    'https://www.wannasurf.com/spot/Australia_Pacific/Australia/NSW/Sydney_South/sandshoes/',
  'Long Reef':
    'https://www.surfline.com/surf-report/long-reef/584204204e65fad6a77093de',
  'The Alley':
    'https://www.surfline.com/surf-report/the-alley/584204204e65fad6a77093fd',
  Elouera: 'https://www.surf-forecast.com/breaks/Elouera_Cronulla',
  Wanda:
    'https://www.surfline.com/surf-reports-forecasts-cams/australia/new-south-wales/sutherland-shire/cronulla/2169956',
  Greenhills:
    'https://www.surfline.com/surf-reports-forecasts-cams/australia/new-south-wales/sutherland-shire/cronulla/2169956',
  Narrabeen:
    'https://www.surfline.com/surf-report/narrabeen/5842041f4e65fad6a7708bfc',
};

const surflineUrlFor = (spotName: string) => {
  const url = surflineSpotUrls[spotName];
  if (!url)
    throw new Error(spotName + ' is missing its verified live-view URL');
  return url;
};

function describeWave(
  spot: { name: string; swellMagnification: number },
  swellHeightFt: number,
  periodSeconds: number
) {
  const periodFactor =
    periodSeconds >= 14
      ? 1.25
      : periodSeconds >= 12
      ? 1.15
      : periodSeconds >= 10
      ? 1.05
      : 0.9;
  if (!Number.isFinite(spot.swellMagnification))
    throw new Error(spot.name + ' is missing its wave-height transformation');
  const faceHeight = Math.max(
    0.5,
    swellHeightFt * spot.swellMagnification * periodFactor
  );
  const lowerFace = Math.max(0.5, Math.floor(faceHeight * 2) / 2);
  const upperFace = Math.max(lowerFace + 0.5, Math.ceil(faceHeight * 2) / 2);
  const bodyReference =
    upperFace <= 1.5
      ? 'Ankle–Shin High'
      : upperFace <= 2.5
      ? 'Knee–Thigh High'
      : upperFace <= 3.5
      ? 'Waist–Belly High'
      : upperFace <= 4.5
      ? 'Chest–Shoulder High'
      : upperFace <= 5.5
      ? 'Head High'
      : upperFace <= 6.5
      ? '1ft Overhead'
      : upperFace <= 8.5
      ? '3ft Overhead'
      : upperFace <= 10.5
      ? 'Double Overhead'
      : 'Double Overhead+';

  return (
    lowerFace.toFixed(1) + '–' + upperFace.toFixed(1) + 'ft · ' + bodyReference
  );
}
function isSurfHour(hour: number, mode: MissionMode) {
  return mode.name === 'Before Work'
    ? hour >= 5 && hour <= 8
    : hour >= 5 && hour <= 18;
}

function sessionEnd(start: string, mode: MissionMode) {
  const end = new Date(start);
  end.setHours(end.getHours() + 2, 0, 0, 0);
  if (mode.name === 'Before Work' && end.getHours() > 10)
    end.setHours(10, 0, 0, 0);
  return end;
}

function missionModeForDate(date: string): MissionMode {
  const day = new Date(date).getDay();
  return day === 0 || day === 6
    ? missionModes.weekendMission
    : missionModes.beforeWork;
}

function buildDailyOutlook(forecasts: SurfForecast[]) {
  const hourly = forecasts.filter(
    (forecast) => forecast.confidence === 'Medium'
  );
  const candidates: WindowCandidate[] = [];

  hourly.forEach((forecast, index) => {
    const nextHour = hourly[index + 1];
    if (!nextHour || nextHour.date.slice(0, 10) !== forecast.date.slice(0, 10))
      return;

    const mode = missionModeForDate(forecast.date);
    const hour = new Date(forecast.date).getHours();
    const firstLight = (forecast as SurfForecast & { firstLight?: string })
      .firstLight;

    if (firstLight && new Date(forecast.date) < new Date(firstLight)) return;
    if (!isSurfHour(hour, mode)) return;

    const openingRanks = rankSpots(forecast.conditions, mode);
    const closingRanks = rankSpots(nextHour.conditions, mode);

    const twoHourRanks = openingRanks
      .map((opening) => {
        const closing = closingRanks.find(
          (candidate) => candidate.spot.name === opening.spot.name
        );
        return closing
          ? {
              ...opening,
              score: Math.round((opening.score + closing.score) / 2),
            }
          : opening;
      })
      .sort((a, b) => b.score - a.score);

    const session = twoHourRanks[0];
    if (session) candidates.push({ forecast, session, rankings: twoHourRanks });
  });

  const byDay = new Map<string, WindowCandidate[]>();
  candidates.forEach((candidate) => {
    const key = candidate.forecast.date.slice(0, 10);
    byDay.set(key, [...(byDay.get(key) ?? []), candidate]);
  });

  return [...byDay.values()].map((day) =>
    day.reduce((best, candidate) =>
      candidate.session.score > best.session.score ? candidate : best
    )
  );
}

const conditionTone = (score: number, maximum: number) => {
  const ratio = score / maximum;
  if (ratio >= 0.7) return 'condition-good';
  if (ratio >= 0.45) return 'condition-fair';
  return 'condition-poor';
};

function App() {
  const [forecasts, setForecasts] = useState<SurfForecast[]>([]);
  const [forecast, setForecast] = useState<SurfForecast | null>(null);
  const [reasoningSpot, setReasoningSpot] = useState<string | null>(null);
  const [showOutlook, setShowOutlook] = useState(false);
  const [showOutlookReasons, setShowOutlookReasons] = useState(false);
  const [dashboardView, setDashboardView] = useState<'live' | 'tomorrow'>(
    'live'
  );

  const [alertsEnabled, setAlertsEnabled] = useState(true);
  const [sessionLog, setSessionLog] = useState<
    Array<{
      id: number;
      date: string;
      spot: string;
      board: string;
      rating: number;
      notes: string;
    }>
  >(() => {
    try {
      return JSON.parse(
        localStorage.getItem('swell-radar-session-log') || '[]'
      );
    } catch {
      return [];
    }
  });
  const [logRating, setLogRating] = useState(4);
  const [logNotes, setLogNotes] = useState('');
  const [selectedBoard, setSelectedBoard] = useState('');
  const [activeView, setActiveView] = useState<
    'home' | 'forecast' | 'alerts' | 'logbook'
  >('home');

  useEffect(() => {
    let cancelled = false;

    const loadForecast = () =>
      getForecast().then((nextForecasts) => {
        if (cancelled) return;
        setForecasts(nextForecasts);
        setForecast(nextForecasts[0] ?? null);
      });

    loadForecast();
    const refreshTimer = window.setInterval(loadForecast, 5 * 60 * 1000);

    return () => {
      cancelled = true;
      window.clearInterval(refreshTimer);
    };
  }, []);

  const learningReady = sessionLog.length >= 3;
  const personalizeSession = (
    session: ReturnType<typeof rankSpots>[number]
  ) => {
    if (!learningReady) return session;

    const spotHistory = sessionLog.filter(
      (entry) => entry.spot === session.spot.name
    );
    const averageRating = spotHistory.length
      ? spotHistory.reduce((sum, entry) => sum + entry.rating, 0) /
        spotHistory.length
      : 3;
    const learnedAdjustment =
      spotHistory.length >= 2
        ? Math.max(-8, Math.min(8, Math.round((averageRating - 3) * 4)))
        : 0;

    const learnedBoards = session.quiver
      .map((board) => {
        const label = board.name + ' ' + board.size;
        const history = sessionLog.filter((entry) => entry.board === label);
        return {
          label,
          count: history.length,
          rating: history.length
            ? history.reduce((sum, entry) => sum + entry.rating, 0) /
              history.length
            : 0,
        };
      })
      .filter((board) => board.count >= 2)
      .sort((a, b) => b.rating - a.rating || b.count - a.count);

    const learnedBoard = learnedBoards[0];
    return {
      ...session,
      score: Math.max(0, Math.min(100, session.score + learnedAdjustment)),
      board:
        learnedBoard && learnedBoard.rating >= 3.5
          ? learnedBoard.label
          : session.board,
      boardScore:
        learnedBoard && learnedBoard.rating >= 3.5
          ? Math.min(
              100,
              session.boardScore + Math.round((learnedBoard.rating - 3) * 4)
            )
          : session.boardScore,
    };
  };

  const outlook = useMemo(
    () =>
      buildDailyOutlook(forecasts).map((window) => ({
        ...window,
        session: personalizeSession(window.session),
        rankings: window.rankings.map(personalizeSession),
      })),
    [forecasts, sessionLog]
  );

  useEffect(() => {
    localStorage.setItem('swell-radar-session-log', JSON.stringify(sessionLog));
  }, [sessionLog]);
  const bestWindow = outlook[0];

  if (!forecast)
    return (
      <main className="dashboard loading">
        <p>🌊 Loading live forecast…</p>
      </main>
    );

  const daylight = forecast as SurfForecast & {
    firstLight?: string;
    lastLight?: string;
  };

  const windForSpot = (
    windDirection: string,
    spot: typeof bestSession.spot
  ) => {
    if (!spot.ideal.offshoreWind.length)
      throw new Error(spot.name + ' is missing its offshore wind profile');
    const actual = directionToDegrees(windDirection);
    const bearings = spot.ideal.offshoreWind.map(directionToDegrees);
    const closest = bearings.reduce((best, bearing) =>
      Math.abs(actual - bearing) < Math.abs(actual - best) ? bearing : best
    );
    return classifyWind(actual, closest);
  };

  if (showOutlook)
    return (
      <main className="radar-shell">
        <header className="radar-header">
          <button
            className="radar-brand"
            onClick={() => {
              setShowOutlook(false);
              setDashboardView('live');
              setActiveView('home');
            }}
            aria-label="Swell Radar home"
          >
            <span>SR</span>
            <strong>Swell Radar</strong>
          </button>
          <nav aria-label="Primary">
            <button
              onClick={() => {
                setShowOutlook(false);
                setActiveView('home');
              }}
            >
              Today
            </button>
            <button className="active">Forecast</button>
            <button
              onClick={() => {
                setShowOutlook(false);
                setActiveView('alerts');
              }}
            >
              Alerts
            </button>
            <button
              onClick={() => {
                setShowOutlook(false);
                setActiveView('logbook');
              }}
            >
              Logbook
            </button>
          </nav>
        </header>

        <section className="page-lead outlook-lead">
          <p className="section-index">02 / Forecast</p>
          <h1>Seven days</h1>
          <p>Best two-hour surf window for each day.</p>
        </section>

        <section className="clean-section outlook-section">
          <header>
            <span>Daily windows</span>
            <button
              className={showOutlookReasons ? 'active' : ''}
              onClick={() => setShowOutlookReasons((current) => !current)}
            >
              {showOutlookReasons ? 'Hide detail' : 'Show detail'}
            </button>
          </header>

          <div className="forecast-calendar">
            {outlook.map((window, index) => (
              <article
                className={'calendar-day ' + qualityTone(window.session.score)}
                key={window.forecast.date}
              >
                <span className="calendar-index">0{index + 1}</span>
                <div className="calendar-main">
                  <time>{formatForecastDate(window.forecast.date)}</time>
                  <h2>{window.session.spot.name}</h2>
                  <p>
                    {formatForecastTime(window.forecast.date)}–
                    {formatForecastTime(
                      sessionEnd(
                        window.forecast.date,
                        missionModeForDate(window.forecast.date)
                      ).toISOString()
                    )}
                  </p>
                </div>
                <div className="calendar-conditions">
                  <span>Swell</span>
                  <strong>
                    {window.forecast.conditions.swellHeightFt}ft ·{' '}
                    {window.forecast.conditions.periodSeconds}s
                  </strong>
                  <span>Wind</span>
                  <strong>
                    {degreesToCompass(
                      Number(
                        window.forecast.conditions.windDirection.replace(
                          '°',
                          ''
                        )
                      )
                    )}{' '}
                    {window.forecast.conditions.windSpeedKnots}kt
                  </strong>
                </div>
                <div className="calendar-score">
                  <strong>{window.session.score}</strong>
                  <small>/100</small>
                </div>
                {showOutlookReasons && (
                  <p className="outlook-reason">
                    Wind {window.session.suitability.breakdown.wind}/30 ·
                    Direction {window.session.suitability.breakdown.direction}
                    /25 · Period {window.session.suitability.breakdown.period}
                    /20
                    {window.session.reasons.length > 0
                      ? ' · ' + window.session.reasons.join(' · ')
                      : ''}
                  </p>
                )}
              </article>
            ))}
          </div>
        </section>

        <footer className="radar-footer">
          <span>
            Sydney · {forecast.updatedAt} ·{' '}
            {forecast.conditions.source === 'observed-calibrated'
              ? `Buoy-adjusted · ${forecast.conditions.observationAgeMinutes}m old`
              : 'Model forecast · buoy unavailable'}
          </span>
          <strong>Swell Radar</strong>
        </footer>
      </main>
    );

  const isTomorrowPreview = dashboardView === 'tomorrow' && Boolean(bestWindow);
  const isForecastWindow = activeView === 'forecast' && Boolean(bestWindow);
  const useTomorrowWindow = isTomorrowPreview || isForecastWindow;
  const rankingForecast = useTomorrowWindow ? bestWindow!.forecast : forecast;
  const activeMode = missionModeForDate(rankingForecast.date);
  const rankedSpots = useTomorrowWindow
    ? bestWindow!.rankings
    : rankSpots(rankingForecast.conditions, activeMode)
        .map(personalizeSession)
        .sort((a, b) => b.score - a.score);
  const bestSession = useTomorrowWindow ? bestWindow!.session : rankedSpots[0];
  const displayConditions =
    bestSession?.conditions ?? rankingForecast.conditions;
  const shortlist = rankedSpots
    .filter((session) => session.spot.name !== bestSession?.spot.name)
    .slice(0, 3);
  const rankingWindCompass = degreesToCompass(
    Number(displayConditions.windDirection.replace('°', ''))
  );

  const swellCompass = degreesToCompass(
    Number(displayConditions.swellDirection.replace('°', ''))
  );
  const windCompass =
    displayConditions.windDirection === 'Unknown'
      ? 'Unknown'
      : degreesToCompass(
          Number(displayConditions.windDirection.replace('°', ''))
        );

  const nextWindShift =
    (() => {
      const current = Number(displayConditions.windDirection.replace('°', ''));
      if (!Number.isFinite(current)) return null;

      const next = forecasts
        .filter(
          (item) =>
            item.confidence === 'Medium' && item.date > rankingForecast.date
        )
        .find((item) => {
          const direction = Number(
            item.conditions.windDirection.replace('°', '')
          );
          if (!Number.isFinite(direction)) return false;
          const difference = Math.abs(
            ((direction - current + 540) % 360) - 180
          );
          return difference >= 45;
        });

      return next
        ? {
            time: next.date,
            direction: degreesToCompass(
              Number(next.conditions.windDirection.replace('°', ''))
            ),
            speed: next.conditions.windSpeedKnots,
          }
        : null;
    },
    [forecasts, rankingForecast.date, displayConditions.windDirection]);

  const forecastCardDate = bestWindow?.forecast.date ?? rankingForecast.date;
  const forecastCardEnd = sessionEnd(
    forecastCardDate,
    missionModeForDate(forecastCardDate)
  ).toISOString();
  const confidenceScore =
    rankingForecast.confidence === 'High'
      ? 88
      : rankingForecast.confidence === 'Medium'
      ? 68
      : 42;
  const conditionAlerts = [
    {
      tone: 'caution',
      icon: '≈',
      title: 'Short-period swell',
      detail:
        'At ' +
        displayConditions.periodSeconds +
        's, expect less organised sets and fewer clean walls.',
    },
    bestSession && {
      tone: 'good',
      icon: '✓',
      title: 'Session window',
      detail:
        bestSession.spot.name +
        ' is currently the strongest option at ' +
        bestSession.score +
        '/100.',
    },
  ].filter(Boolean) as Array<{
    tone: string;
    icon: string;
    title: string;
    detail: string;
  }>;
  const saveSession = () => {
    if (!bestSession) return;
    setSessionLog((entries) =>
      [
        {
          id: Date.now(),
          date: new Date().toISOString(),
          spot: bestSession.spot.name,
          board: selectedBoard || bestSession.board,
          rating: logRating,
          notes: logNotes.trim(),
        },
        ...entries,
      ].slice(0, 12)
    );
    setLogNotes('');
  };

  return (
    <main className="radar-shell">
      <header className="radar-header">
        <button
          className="radar-brand"
          onClick={() => {
            setDashboardView('live');
            setActiveView('home');
          }}
          aria-label="Swell Radar home"
        >
          <span>SR</span>
          <strong>Swell Radar</strong>
        </button>
        <nav aria-label="Primary">
          {(
            [
              ['home', 'Today'],
              ['forecast', 'Forecast'],
              ['alerts', 'Alerts'],
              ['logbook', 'Logbook'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              className={activeView === id ? 'active' : ''}
              onClick={() => {
                if (id === 'home') setDashboardView('live');
                setActiveView(id);
              }}
            >
              {label}
            </button>
          ))}
        </nav>
      </header>

      {activeView === 'home' && bestSession && (
        <>
          <section className="editorial-hero">
            <p className="section-index">
              01 / Today · {formatForecastTime(rankingForecast.date)}
            </p>
            <div className="hero-grid">
              <div>
                <p className="hero-kicker">
                  {isTomorrowPreview ? 'Tomorrow morning' : 'Recommended break'}
                </p>
                <h1>{bestSession.spot.name}</h1>
                <p className="hero-summary">
                  {describeWave(
                    bestSession.spot,
                    displayConditions.swellHeightFt,
                    displayConditions.periodSeconds
                  )}
                  {' · '}
                  {windForSpot(
                    displayConditions.windDirection,
                    bestSession.spot
                  )}
                  {' · '}
                  {displayConditions.windSpeedKnots}kt
                </p>
              </div>
              <div className={'score-orbit ' + qualityTone(bestSession.score)}>
                <strong>{bestSession.score}</strong>
                <span>/100</span>
                <small>{qualityLabel(bestSession.score)}</small>
              </div>
            </div>
          </section>

          <section className="metrics-strip" aria-label="Current conditions">
            <div
              className={conditionTone(
                bestSession.suitability.breakdown.size,
                10
              )}
            >
              <span>Swell</span>
              <strong>
                {displayConditions.swellHeightFt}ft {swellCompass}
              </strong>
              <small>{bestSession.suitability.breakdown.size}/10</small>
            </div>
            <div
              className={conditionTone(
                bestSession.suitability.breakdown.period,
                20
              )}
            >
              <span>Period</span>
              <strong>{displayConditions.periodSeconds}s</strong>
              <small>{bestSession.suitability.breakdown.period}/20</small>
            </div>
            <div
              className={conditionTone(
                bestSession.suitability.breakdown.wind,
                30
              )}
            >
              <span>Wind</span>
              <strong>
                {windForSpot(displayConditions.windDirection, bestSession.spot)}{' '}
                · {displayConditions.windSpeedKnots}kt
              </strong>
              <small>{bestSession.suitability.breakdown.wind}/30</small>
            </div>
          </section>

          <section className="recommendation-line">
            <div>
              <span>Board</span>
              <strong>{bestSession.board}</strong>
              <small>
                {bestSession.boardScore}% match
                {learningReady ? ' · personalised' : ''}
              </small>
            </div>
            <div>
              <span>Drive</span>
              <strong>{bestSession.driveMinutes} min</strong>
              <small>
                {windForSpot(displayConditions.windDirection, bestSession.spot)}{' '}
                wind
              </small>
            </div>
            <div>
              <span>Light</span>
              <strong>
                {daylight.lastLight
                  ? formatForecastTime(daylight.lastLight)
                  : '—'}
              </strong>
              <small>Last light</small>
            </div>
            <div className="action-cluster">
              <a
                href={surflineUrlFor(bestSession.spot.name)}
                target="_blank"
                rel="noreferrer"
              >
                Live cam ↗
              </a>
              <button
                onClick={() =>
                  setReasoningSpot(reasoningSpot ? null : bestSession.spot.name)
                }
              >
                {reasoningSpot ? 'Close detail' : 'Why this call'}
              </button>
              <button
                className="solid"
                onClick={() => setActiveView('forecast')}
              >
                Next window →
              </button>
            </div>
          </section>

          {reasoningSpot === bestSession.spot.name && (
            <DebugPanel
              ocean={bestSession.ocean}
              suitability={bestSession.suitability}
              score={bestSession.score}
              quiver={bestSession.quiver}
            />
          )}
        </>
      )}

      {activeView === 'forecast' && (
        <>
          <section className="page-lead">
            <p className="section-index">02 / Forecast</p>
            <h1>Forecast</h1>
            <p>Tomorrow morning, hourly conditions and ranked alternatives.</p>
          </section>

          {bestWindow && (
            <section
              className={`tomorrow-feature ${qualityTone(
                bestWindow.session.score
              )}`}
            >
              <div>
                <span>Tomorrow morning</span>
                <h2>{bestWindow.session.spot.name}</h2>
                <p>
                  {formatForecastTime(bestWindow.forecast.date)} ·{' '}
                  {bestWindow.forecast.conditions.swellHeightFt}ft at{' '}
                  {bestWindow.forecast.conditions.periodSeconds}s
                </p>
                <p className="ideal-window">
                  Ideal window · {formatForecastTime(forecastCardDate)} –{' '}
                  {formatForecastTime(forecastCardEnd)}
                </p>
              </div>
              <strong>
                {bestWindow.session.score}
                <small>/100</small>
              </strong>
              <div className="tomorrow-actions">
                <button
                  className="secondary"
                  onClick={() =>
                    setReasoningSpot((spot) =>
                      spot === bestWindow.session.spot.name
                        ? null
                        : bestWindow.session.spot.name
                    )
                  }
                >
                  {reasoningSpot === bestWindow.session.spot.name
                    ? 'Hide detail'
                    : 'Detail'}
                </button>
                <button
                  onClick={() => {
                    setDashboardView('tomorrow');
                    setActiveView('home');
                  }}
                >
                  Open session →
                </button>
              </div>
              {reasoningSpot === bestWindow.session.spot.name && (
                <DebugPanel
                  ocean={bestWindow.session.ocean}
                  suitability={bestWindow.session.suitability}
                  score={bestWindow.session.score}
                  quiver={bestWindow.session.quiver}
                />
              )}
            </section>
          )}

          <section className="clean-section forecast-options-section">
            <header>
              <span>Other options</span>
              <button
                className="week-view-cta"
                onClick={() => setShowOutlook(true)}
              >
                7-day view →
              </button>
            </header>
            <div className="rank-list">
              {shortlist.map((session, index) => (
                <article
                  key={session.spot.name}
                  className={qualityTone(session.score)}
                >
                  <span>0{index + 2}</span>
                  <div>
                    <h3>{session.spot.name}</h3>
                    <p>
                      {describeWave(
                        session.spot,
                        session.conditions.swellHeightFt,
                        session.conditions.periodSeconds
                      )}
                    </p>
                    <p className="ideal-window">
                      Ideal window · {formatForecastTime(forecastCardDate)} –{' '}
                      {formatForecastTime(forecastCardEnd)}
                    </p>
                  </div>
                  <div>
                    <strong>{session.score}</strong>
                    <small>/100</small>
                  </div>
                  <button
                    onClick={() =>
                      setReasoningSpot(
                        reasoningSpot === session.spot.name
                          ? null
                          : session.spot.name
                      )
                    }
                  >
                    Detail
                  </button>
                  {reasoningSpot === session.spot.name && (
                    <DebugPanel
                      ocean={session.ocean}
                      suitability={session.suitability}
                      score={session.score}
                      quiver={session.quiver}
                    />
                  )}
                </article>
              ))}
            </div>
          </section>
        </>
      )}

      {activeView === 'alerts' && (
        <>
          <section className="page-lead">
            <p className="section-index">03 / Signals</p>
            <h1>Condition alerts</h1>
            <p>Wind, swell and confidence changes.</p>
          </section>

          <section className="signal-summary">
            <div>
              <span>Forecast confidence</span>
              <strong>{confidenceScore}%</strong>
              <small>
                {rankingForecast.confidence} confidence · {forecasts.length}{' '}
                observations
              </small>
            </div>
            <button
              className={alertsEnabled ? 'active' : ''}
              onClick={() => setAlertsEnabled((value) => !value)}
            >
              {alertsEnabled ? 'Signals on' : 'Signals paused'}
            </button>
          </section>

          {alertsEnabled && (
            <section className="signal-list">
              {conditionAlerts.map((alert, index) => (
                <article key={alert.title}>
                  <span>0{index + 1}</span>
                  <div>
                    <strong>{alert.title}</strong>
                    <p>{alert.detail}</p>
                  </div>
                  <b>{alert.icon}</b>
                </article>
              ))}
            </section>
          )}
        </>
      )}

      {activeView === 'logbook' && (
        <>
          <section className="page-lead">
            <p className="section-index">04 / Logbook</p>
            <h1>Session log</h1>
            <p>
              {learningReady
                ? 'Recommendations are learning from your sessions.'
                : 'Three sessions unlock gradual personalisation.'}
            </p>
          </section>

          <section className="log-editor">
            <div className="log-context">
              <span>Break</span>
              <strong>{bestSession?.spot.name}</strong>
            </div>
            <label>
              <span>Board</span>
              <select
                aria-label="Board"
                value={selectedBoard || bestSession?.board || ''}
                onChange={(event) => setSelectedBoard(event.target.value)}
              >
                {bestSession?.quiver.map((board) => {
                  const label = board.name + ' ' + board.size;
                  return (
                    <option key={label} value={label}>
                      {label} · {board.score}%
                    </option>
                  );
                })}
              </select>
            </label>
            <label>
              <span>Rating</span>
              <select
                aria-label="Rating"
                value={logRating}
                onChange={(event) => setLogRating(Number(event.target.value))}
              >
                {[5, 4, 3, 2, 1].map((value) => (
                  <option key={value} value={value}>
                    {'★'.repeat(value)}
                    {'☆'.repeat(5 - value)}
                  </option>
                ))}
              </select>
            </label>
            <label className="note-field">
              <span>Note</span>
              <input
                aria-label="Session notes"
                placeholder="One useful observation…"
                value={logNotes}
                onChange={(event) => setLogNotes(event.target.value)}
              />
            </label>
            <button className="save-log" onClick={saveSession}>
              Save session
            </button>
          </section>

          <div className="learning-meter">
            <span
              style={{
                width: Math.min(100, (sessionLog.length / 3) * 100) + '%',
              }}
            />
          </div>
          <p className="learning-copy">
            {learningReady
              ? 'Learning active · changes remain capped'
              : 3 -
                sessionLog.length +
                ' more session' +
                (3 - sessionLog.length === 1 ? '' : 's') +
                ' to begin learning'}
          </p>

          <section className="history-list">
            <header>
              <span>Recent sessions</span>
              <small>{sessionLog.length} logged</small>
            </header>
            {sessionLog.length === 0 && (
              <p className="empty-state">
                Your first session will appear here.
              </p>
            )}
            {sessionLog.slice(0, 6).map((entry) => (
              <article key={entry.id}>
                <time>
                  {new Date(entry.date).toLocaleDateString('en-AU', {
                    day: 'numeric',
                    month: 'short',
                  })}
                </time>
                <div>
                  <strong>{entry.spot}</strong>
                  <p>
                    {entry.board}
                    {entry.notes ? ' · ' + entry.notes : ''}
                  </p>
                </div>
                <span>{'★'.repeat(entry.rating)}</span>
                <button
                  aria-label={'Delete ' + entry.spot + ' log'}
                  onClick={() =>
                    setSessionLog((items) =>
                      items.filter((item) => item.id !== entry.id)
                    )
                  }
                >
                  ×
                </button>
              </article>
            ))}
          </section>
        </>
      )}

      <footer className="radar-footer">
        <span>
            Sydney · {forecast.updatedAt} ·{' '}
            {forecast.conditions.source === 'observed-calibrated'
              ? `Buoy-adjusted · ${forecast.conditions.observationAgeMinutes}m old`
              : 'Model forecast · buoy unavailable'}
          </span>
        <strong>Swell Radar</strong>
      </footer>
    </main>
  );
}

export default App;
export type SurfConditions = {
  swellHeightFt: number;
  swellDirection: string;
  periodSeconds: number;

  windDirection: string;
  windSpeedKnots: number;
};

export type SurfForecast = {
  date: string;

  updatedAt: string;

  confidence: 'High' | 'Medium' | 'Low';

  conditions: SurfConditions;
};
