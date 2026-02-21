import './CategoryChart.css';

interface CategoryChartProps {
  categoryCounts: Record<string, number>;
}

const CATEGORY_CONFIG: Record<string, { label: string; color: string; emoji: string }> = {
  urgency:            { label: 'Urgency',          color: '#ef4444', emoji: '\u23F0' },
  scarcity:           { label: 'Scarcity',         color: '#f97316', emoji: '\uD83D\uDCE6' },
  consent:            { label: 'Consent',          color: '#a855f7', emoji: '\u2611\uFE0F' },
  hidden_action:      { label: 'Hidden Actions',   color: '#6366f1', emoji: '\uD83D\uDD75\uFE0F' },
  roach_motel:        { label: 'Roach Motel',      color: '#ec4899', emoji: '\uD83E\uDEB3' },
  social_proof:       { label: 'Social Proof',     color: '#14b8a6', emoji: '\uD83D\uDC65' },
  confirmshaming:     { label: 'Confirmshaming',   color: '#f43f5e', emoji: '\uD83D\uDE22' },
  forced_continuity:  { label: 'Forced Continuity',color: '#e11d48', emoji: '\uD83D\uDCB3' },
  countdown:          { label: 'Fake Countdown',   color: '#d946ef', emoji: '\u23F1\uFE0F' },
  misleading:         { label: 'Misleading',       color: '#eab308', emoji: '\u26A0\uFE0F' },
};

export function CategoryChart({ categoryCounts }: CategoryChartProps) {
  const entries = Object.entries(categoryCounts).filter(([, v]) => v > 0);
  if (entries.length === 0) return null;

  const maxCount = Math.max(...entries.map(([, v]) => v));

  return (
    <div className="category-chart">
      <h2>Breakdown by category</h2>
      <div className="category-bars">
        {entries.map(([cat, count]) => {
          const cfg = CATEGORY_CONFIG[cat] ?? { label: cat, color: '#71717a', emoji: '\u26A0\uFE0F' };
          const pct = Math.round((count / maxCount) * 100);
          return (
            <div className="category-row" key={cat}>
              <span className="category-label">
                <span className="category-emoji">{cfg.emoji}</span>
                {cfg.label}
              </span>
              <div className="category-bar-track">
                <div
                  className="category-bar-fill"
                  style={{ width: `${pct}%`, backgroundColor: cfg.color }}
                />
              </div>
              <span className="category-count">{count}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
