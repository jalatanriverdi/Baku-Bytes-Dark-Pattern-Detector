import { runScan } from '../detector';
import type { DOMFinding } from '../detector/dom-scanner';
import type { ContentScanResult } from '../types';

const HIGHLIGHT_CLASS = 'dpd-highlight';
const HIGHLIGHT_ID_PREFIX = 'dpd-highlight-';

let currentHighlights: { id: string; el: Element }[] = [];

function clearHighlights(): void {
  currentHighlights.forEach(({ id }) => {
    const el = document.getElementById(id);
    if (el) el.remove();
  });
  document.querySelectorAll(`.${HIGHLIGHT_CLASS}`).forEach((el) => el.classList.remove(HIGHLIGHT_CLASS));
  currentHighlights = [];
}

function highlightElement(finding: DOMFinding, index: number): void {
  const el = finding.element;
  if (!el || !el.isConnected) return;

  el.classList.add(HIGHLIGHT_CLASS);
  el.setAttribute('data-dpd-index', String(index));
  el.setAttribute('data-dpd-reason', finding.reason);
  el.setAttribute('data-dpd-rule', finding.rule.name);

  const id = `${HIGHLIGHT_ID_PREFIX}${index}`;
  currentHighlights.push({ id, el: el });
}

function highlightDOMFindings(domFindings: DOMFinding[]): void {
  clearHighlights();
  domFindings.forEach((f, i) => highlightElement(f, i));
}

function toSerializable(result: ReturnType<typeof runScan>): ContentScanResult {
  return {
    url: result.url,
    darknessScore: result.darknessScore,
    textFindings: result.textFindings.map((f) => ({
      ruleName: f.rule.name,
      category: f.rule.category,
      psychology: f.rule.psychology,
      match: f.match,
      context: f.context,
      severity: f.rule.severity,
    })),
    domFindings: result.domFindings.map((f, i) => ({
      ruleName: f.rule.name,
      category: f.rule.category,
      psychology: f.rule.psychology,
      snippet: f.snippet,
      reason: f.reason,
      severity: f.rule.severity,
      index: i,
    })),
    summary: result.summary,
    categoryCounts: result.categoryCounts,
  };
}

function performScan(): ContentScanResult {
  const result = runScan(document);
  highlightDOMFindings(result.domFindings);
  return toSerializable(result);
}

chrome.runtime.onMessage.addListener(
  (
    msg: { type: string },
    _sender: chrome.runtime.MessageSender,
    sendResponse: (r: ContentScanResult) => void
  ) => {
    if (msg.type === 'SCAN_PAGE') {
      try {
        const scanResult = performScan();
        sendResponse(scanResult);
      } catch {
        sendResponse({
          url: document.location?.href ?? '',
          darknessScore: 0,
          textFindings: [],
          domFindings: [],
          summary: [],
          categoryCounts: {},
        });
      }
    }
    if (msg.type === 'CLEAR_HIGHLIGHTS') {
      clearHighlights();
      sendResponse({} as ContentScanResult);
    }
    return true;
  }
);
