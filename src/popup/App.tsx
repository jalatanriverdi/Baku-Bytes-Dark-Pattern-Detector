import { useEffect, useState } from 'react';
import type { ContentScanResult } from '../types';
import { ScoreMeter } from './ScoreMeter';
import { FindingCard } from './FindingCard';
import { CategoryChart } from './CategoryChart';
import { HistoryTab } from './HistoryTab';
import { ExportReport } from './ExportReport';

type Tab = 'scan' | 'history';

export default function App() {
  const [result, setResult] = useState<ContentScanResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>('scan');

  useEffect(() => {
    let cancelled = false;

    async function scan() {
      try {
        const [activeTab] = await chrome.tabs.query({
          active: true,
          currentWindow: true,
        });
        if (!activeTab?.id) {
          setError('No active tab');
          setLoading(false);
          return;
        }
        const response = await chrome.tabs.sendMessage(activeTab.id, {
          type: 'SCAN_PAGE',
        });
        if (!cancelled) {
          const r = response as ContentScanResult;
          r.timestamp = Date.now();
          setResult(r);

          // Save to history
          chrome.storage.local.get('scanHistory', (data) => {
            const history = (data.scanHistory ?? []) as Array<Record<string, unknown>>;
            history.unshift({
              url: r.url,
              darknessScore: r.darknessScore,
              timestamp: r.timestamp,
              summary: r.summary,
              totalFindings: r.textFindings.length + r.domFindings.length,
            });
            chrome.storage.local.set({
              scanHistory: history.slice(0, 50),
            });
          });
        }
      } catch {
        if (!cancelled) {
          setError(
            'Could not scan this page. Try refreshing and opening the popup again.'
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    scan();
    return () => {
      cancelled = true;
    };
  }, []);

  const clearHighlights = async () => {
    const [activeTab] = await chrome.tabs.query({
      active: true,
      currentWindow: true,
    });
    if (activeTab?.id) {
      await chrome.tabs.sendMessage(activeTab.id, { type: 'CLEAR_HIGHLIGHTS' });
    }
  };

  if (loading) {
    return (
      <div className="popup-loading">
        <div className="spinner" />
        <p>Scanning page for dark patterns...</p>
      </div>
    );
  }

  if (error && tab === 'scan') {
    return (
      <div className="popup">
        <div className="popup-tabs">
          <button className={`tab-btn ${tab === 'scan' ? 'tab-btn--active' : ''}`} onClick={() => setTab('scan')}>Scan</button>
          <button className={`tab-btn ${tab === 'history' ? 'tab-btn--active' : ''}`} onClick={() => setTab('history')}>History</button>
        </div>
        <div className="popup-error">
          <span className="popup-error-icon">!</span>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  const allFindings = result ? [
    ...result.textFindings.map((f) => ({
      ...f,
      kind: 'text' as const,
      snippet: f.match,
      reason: f.ruleName,
    })),
    ...result.domFindings.map((f) => ({
      ...f,
      kind: 'dom' as const,
      snippet: f.snippet,
      reason: f.reason,
      ruleName: f.ruleName,
      category: f.category,
      psychology: f.psychology,
      severity: f.severity,
    })),
  ] : [];

  const riskLevel = result
    ? result.darknessScore >= 70
      ? 'high'
      : result.darknessScore >= 40
        ? 'medium'
        : 'low'
    : 'low';

  return (
    <div className="popup">
      <header className="popup-header">
        <h1 className="popup-title">Dark Pattern Detector</h1>
      </header>

      <div className="popup-tabs">
        <button
          className={`tab-btn ${tab === 'scan' ? 'tab-btn--active' : ''}`}
          onClick={() => setTab('scan')}
        >
          Scan
        </button>
        <button
          className={`tab-btn ${tab === 'history' ? 'tab-btn--active' : ''}`}
          onClick={() => setTab('history')}
        >
          History
        </button>
      </div>

      {tab === 'history' && <HistoryTab />}

      {tab === 'scan' && result && (
        <>
          <section className="popup-score-section">
            <ScoreMeter score={result.darknessScore} riskLevel={riskLevel} />
            <p className="popup-score-label">
              {riskLevel === 'high' && 'High manipulation risk'}
              {riskLevel === 'medium' && 'Moderate manipulation risk'}
              {riskLevel === 'low' && 'Low manipulation risk'}
            </p>
            <p className="popup-finding-count">
              {allFindings.length} pattern{allFindings.length !== 1 ? 's' : ''} detected
            </p>
          </section>

          {result.categoryCounts && (
            <CategoryChart categoryCounts={result.categoryCounts} />
          )}

          {result.summary.length > 0 && (
            <section className="popup-summary">
              <h2>Detected</h2>
              <ul>
                {result.summary.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </section>
          )}

          <section className="popup-findings">
            <div className="popup-findings-header">
              <h2>Psychological tricks used</h2>
              <button
                type="button"
                className="popup-clear"
                onClick={clearHighlights}
                title="Clear highlights on page"
              >
                Clear highlights
              </button>
            </div>
            {allFindings.length === 0 ? (
              <p className="popup-no-findings">
                No dark patterns detected on this page.
              </p>
            ) : (
              <div className="popup-findings-list">
                {allFindings.map((f, i) => (
                  <FindingCard
                    key={`${f.kind}-${i}`}
                    kind={f.kind}
                    ruleName={f.ruleName}
                    category={f.category}
                    psychology={f.psychology}
                    snippet={f.snippet}
                    reason={f.reason}
                    severity={f.severity}
                    context={'context' in f ? (f as { context?: string }).context : undefined}
                  />
                ))}
              </div>
            )}
          </section>

          <ExportReport result={result} />

          <footer className="popup-footer">
            <p>
              This site uses design choices that can nudge or pressure users.
              Knowing them helps you decide more freely.
            </p>
          </footer>
        </>
      )}
    </div>
  );
}
