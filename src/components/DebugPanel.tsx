import type { DayQuality } from '../forecast/dayQuality';
import type { SpotSuitability } from '../surf/spotSuitability';

type Props = {
  ocean: DayQuality;
  suitability: SpotSuitability;
  score: number;
  quiver: { name: string; size: string; score: number; reasons: string[] }[];
};

const scoreTone = (score: number, maximum: number) => {
  const ratio = score / maximum;
  if (ratio >= 0.7) return 'condition-good';
  if (ratio >= 0.45) return 'condition-fair';
  return 'condition-poor';
};

export default function DebugPanel({ suitability, score, quiver }: Props) {
  const bestBoard = quiver[0];
  const factors = [
    ['Wind', suitability.breakdown.wind, 30],
    ['Swell direction', suitability.breakdown.direction, 25],
    ['Swell period', suitability.breakdown.period, 20],
    ['Surfable size', suitability.breakdown.size, 10],
    ['Break reliability', suitability.breakdown.reliability, 10],
    ['Tide fit', suitability.breakdown.tide, 5],
  ] as const;

  return (
    <section className="reasoning-panel">
      <header className="reasoning-header">
        <strong>Score detail</strong>
        <b>
          {score}
          <small>/100</small>
        </b>
      </header>

      <div className="reasoning-columns">
        <div className="reasoning-group">
          <div className="reasoning-group-title">
            <span>Base break score</span>
            <strong>{suitability.score}/100</strong>
          </div>
          <div className="score-factors">
            {factors.map(([label, value, maximum]) => (
              <span className={scoreTone(value, maximum)} key={label}>
                {label}
                <b>
                  {value}/{maximum}
                </b>
              </span>
            ))}
          </div>
          <p className="score-calculation">
            Raw {suitability.rawScore}/100 · Core conditions{' '}
            {Math.round(suitability.conditionMultiplier * 100)}% · Final{' '}
            {suitability.score}/100
          </p>
        </div>

        {suitability.reasons.length > 0 && (
          <div className="reasoning-notes">
            <span>Why it scored this way</span>
            <p>{suitability.reasons.join(' · ')}</p>
          </div>
        )}

        {bestBoard && (
          <div className="reasoning-group reasoning-board">
            <div className="reasoning-group-title">
              <span>Board</span>
              <strong>{bestBoard.score}% match</strong>
            </div>
            <p>
              {bestBoard.name} {bestBoard.size}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
