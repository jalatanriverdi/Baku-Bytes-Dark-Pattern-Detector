import { useEffect, useState } from 'react';
import type { HistoryEntry } from '../types';
import './HistoryTab.css';

export function HistoryTab() {
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    chrome.storage.local.get('scanHistory', (data) => {
      const h = (data.scanHistory ?? []) as HistoryEntry[];
      setHistory(h.sort((a, b) => b.timestamp - a.timestamp).slice(0, 30));
    });
  }, []);

  const clearHistory = () => {
    chrome.storage.local.set({ scanHistory: [] }, () => {
      setHistory([]);
    });
  };

  const riskClass = (score: number) =>
    score >= 70 ? 'high' : score >= 40 ? 'medium' : 'low';

  if (history.length === 0) {
    return (
      <div className="history-empty">
        <p>No scan history yet. Scan a few pages to start building your report.</p>
      </div>
    );
  }

  return (
    <div className="history-tab">
      <div className="history-header">
        <h2>Scan history</h2>
        <button type="button" className="history-clear" onClick={clearHistory}>
          Clear all
        </button>
      </div>
      <div className="history-list">
        {history.map((entry, i) => {
          const domain = (() => {
            try { return new URL(entry.url).hostname; } catch { return entry.url; }
          })();
          const time = new Date(entry.timestamp).toLocaleString(undefined, {
            month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
          });
          return (
            <div className="history-item" key={`${entry.url}-${entry.timestamp}-${i}`}>
              <div className="history-item-left">
                <span className={`history-score history-score--${riskClass(entry.darknessScore)}`}>
                  {entry.darknessScore}
                </span>
              </div>
              <div className="history-item-right">
                <span className="history-domain">{domain}</span>
                <span className="history-time">{time}</span>
                <span className="history-findings">
                  {entry.totalFindings} finding{entry.totalFindings !== 1 ? 's' : ''}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
