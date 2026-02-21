import './ScoreMeter.css';

type RiskLevel = 'low' | 'medium' | 'high';

interface ScoreMeterProps {
  score: number;
  riskLevel: RiskLevel;
}

export function ScoreMeter({ score, riskLevel }: ScoreMeterProps) {
  const circumference = 2 * Math.PI * 42;
  const strokeDashoffset = circumference - (score / 100) * circumference;
  const color =
    riskLevel === 'high'
      ? '#e11d48'
      : riskLevel === 'medium'
        ? '#f59e0b'
        : '#22c55e';

  return (
    <div className="score-meter">
      <svg className="score-meter-svg" viewBox="0 0 100 100">
        <circle
          className="score-meter-bg"
          cx="50"
          cy="50"
          r="42"
          fill="none"
          strokeWidth="8"
        />
        <circle
          className="score-meter-fill"
          cx="50"
          cy="50"
          r="42"
          fill="none"
          strokeWidth="8"
          stroke={color}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          transform="rotate(-90 50 50)"
        />
      </svg>
      <span className="score-meter-value" style={{ color }}>
        {score}
      </span>
      <span className="score-meter-max">/100</span>
    </div>
  );
}
