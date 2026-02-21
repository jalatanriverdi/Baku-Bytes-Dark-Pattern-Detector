import './FindingCard.css';

interface FindingCardProps {
  kind: 'text' | 'dom';
  ruleName: string;
  category: string;
  psychology: string;
  snippet: string;
  reason: string;
  severity: number;
  context?: string;
}

export function FindingCard({
  ruleName,
  category,
  psychology,
  snippet,
  reason,
  severity,
  context,
}: FindingCardProps) {
  const severityLabel =
    severity >= 80 ? 'High' : severity >= 50 ? 'Medium' : 'Low';

  return (
    <div className="finding-card">
      <div className="finding-card-header">
        <span className="finding-card-rule">{ruleName}</span>
        <span className={`finding-card-severity finding-card-severity--${severityLabel.toLowerCase()}`}>
          {severityLabel}
        </span>
      </div>
      <p className="finding-card-psychology">{psychology}</p>
      <p className="finding-card-snippet" title={snippet}>
        "{snippet.slice(0, 80)}{snippet.length > 80 ? '…' : ''}"
      </p>
      {reason && reason !== ruleName && (
        <p className="finding-card-reason">{reason}</p>
      )}
      {context && (
        <p className="finding-card-context">Context: {context.slice(0, 100)}…</p>
      )}
    </div>
  );
}
