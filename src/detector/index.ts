import { ALL_RULES, type DetectionRule } from './rules';
import { runDOMScans, type DOMFinding } from './dom-scanner';

export interface TextFinding {
  rule: DetectionRule;
  match: string;
  index: number;
  context: string;
}

export interface ScanResult {
  url: string;
  darknessScore: number;
  textFindings: TextFinding[];
  domFindings: DOMFinding[];
  allFindings: Array<{ type: 'text' | 'dom'; finding: TextFinding | DOMFinding }>;
  summary: string[];
  categoryCounts: Record<string, number>;
}

function extractVisibleText(doc: Document, maxLength = 15000): string {
  const clone = doc.body?.cloneNode(true) as HTMLElement | null;
  if (!clone) return '';

  clone.querySelectorAll('script, style, noscript').forEach((el) => el.remove());
  const text = clone.innerText ?? clone.textContent ?? '';
  return text.slice(0, maxLength);
}

function runTextRules(text: string): TextFinding[] {
  const findings: TextFinding[] = [];
  const lower = text.toLowerCase();

  for (const rule of ALL_RULES) {
    if (rule.regex) {
      const regex = new RegExp(rule.regex.source, rule.regex.flags);
      let m: RegExpExecArray | null;
      while ((m = regex.exec(text)) !== null) {
        const start = Math.max(0, m.index - 40);
        const end = Math.min(text.length, m.index + m[0].length + 40);
        findings.push({
          rule,
          match: m[0],
          index: m.index,
          context: (start > 0 ? '\u2026' : '') + text.slice(start, end) + (end < text.length ? '\u2026' : ''),
        });
      }
    }
    if (rule.keywords) {
      for (const kw of rule.keywords) {
        const idx = lower.indexOf(kw.toLowerCase());
        if (idx !== -1) {
          const start = Math.max(0, idx - 30);
          const end = Math.min(text.length, idx + kw.length + 30);
          findings.push({
            rule,
            match: text.slice(idx, idx + kw.length),
            index: idx,
            context: (start > 0 ? '\u2026' : '') + text.slice(start, end) + (end < text.length ? '\u2026' : ''),
          });
        }
      }
    }
  }

  return findings;
}

function computeScore(
  textFindings: TextFinding[],
  domFindings: DOMFinding[]
): number {
  const weight = (f: { rule: DetectionRule }) => f.rule.severity;
  const textSum = textFindings.reduce((s, f) => s + weight(f), 0);
  const domSum = domFindings.reduce((s, f) => s + weight(f), 0);
  const count = textFindings.length + domFindings.length;
  if (count === 0) return 0;
  const avg = (textSum + domSum) / count;
  const countFactor = Math.min(count * 3, 25);
  return Math.min(100, Math.round(avg * 0.75 + countFactor));
}

function buildSummary(
  textFindings: TextFinding[],
  domFindings: DOMFinding[]
): string[] {
  const names = new Set<string>();
  textFindings.forEach((f) => names.add(f.rule.name));
  domFindings.forEach((f) => names.add(f.rule.name));
  return Array.from(names);
}

function buildCategoryCounts(
  textFindings: TextFinding[],
  domFindings: DOMFinding[]
): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const f of textFindings) {
    counts[f.rule.category] = (counts[f.rule.category] ?? 0) + 1;
  }
  for (const f of domFindings) {
    counts[f.rule.category] = (counts[f.rule.category] ?? 0) + 1;
  }
  return counts;
}

export function runScan(doc: Document): ScanResult {
  const url = doc.location?.href ?? '';
  const text = extractVisibleText(doc);
  const textFindings = runTextRules(text);
  const domFindings = runDOMScans(doc);

  const allFindings = [
    ...textFindings.map((f) => ({ type: 'text' as const, finding: f })),
    ...domFindings.map((f) => ({ type: 'dom' as const, finding: f })),
  ];

  const darknessScore = computeScore(textFindings, domFindings);
  const summary = buildSummary(textFindings, domFindings);
  const categoryCounts = buildCategoryCounts(textFindings, domFindings);

  return {
    url,
    darknessScore,
    textFindings,
    domFindings,
    allFindings,
    summary,
    categoryCounts,
  };
}
