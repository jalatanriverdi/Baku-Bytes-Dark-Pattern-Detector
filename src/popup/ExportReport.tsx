import type { ContentScanResult } from '../types';
import './ExportReport.css';

interface ExportReportProps {
  result: ContentScanResult;
}

function generateReport(result: ContentScanResult): string {
  const riskLevel =
    result.darknessScore >= 70 ? 'HIGH' : result.darknessScore >= 40 ? 'MODERATE' : 'LOW';

  const allFindings = [
    ...result.textFindings.map((f) => ({
      type: 'Text',
      name: f.ruleName,
      category: f.category,
      psychology: f.psychology,
      detail: f.match,
      severity: f.severity,
    })),
    ...result.domFindings.map((f) => ({
      type: 'DOM',
      name: f.ruleName,
      category: f.category,
      psychology: f.psychology,
      detail: f.snippet,
      severity: f.severity,
    })),
  ];

  const date = new Date().toLocaleString();

  let report = `
========================================
  DARK PATTERN DETECTOR - AUDIT REPORT
========================================

URL:           ${result.url}
Date:          ${date}
Darkness Score: ${result.darknessScore}/100
Risk Level:    ${riskLevel}
Total Findings: ${allFindings.length}

----------------------------------------
  SUMMARY
----------------------------------------
${result.summary.map((s) => `  • ${s}`).join('\n')}

----------------------------------------
  DETAILED FINDINGS
----------------------------------------
`;

  allFindings.forEach((f, i) => {
    report += `
[${i + 1}] ${f.name}
    Category:   ${f.category}
    Type:       ${f.type}
    Severity:   ${f.severity}/100
    Psychology: ${f.psychology}
    Detail:     "${f.detail}"
`;
  });

  report += `
========================================
  CATEGORY BREAKDOWN
========================================
`;

  if (result.categoryCounts) {
    Object.entries(result.categoryCounts)
      .filter(([, v]) => v > 0)
      .forEach(([cat, count]) => {
        report += `  ${cat}: ${count} finding(s)\n`;
      });
  }

  report += `
========================================
  DISCLAIMER
========================================
This report was generated automatically by the
Dark Pattern Detector browser extension. Results
are based on heuristic rules and DOM analysis.
False positives may occur. This report is intended
for educational and compliance auditing purposes.
========================================
`;

  return report;
}

export function ExportReport({ result }: ExportReportProps) {
  const handleExport = () => {
    const report = generateReport(result);
    const blob = new Blob([report], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const domain = (() => {
      try { return new URL(result.url).hostname; } catch { return 'report'; }
    })();
    a.href = url;
    a.download = `dark-pattern-report-${domain}-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopy = async () => {
    const report = generateReport(result);
    await navigator.clipboard.writeText(report);
  };

  return (
    <div className="export-section">
      <button type="button" className="export-btn export-btn--download" onClick={handleExport}>
        Download Report
      </button>
      <button type="button" className="export-btn export-btn--copy" onClick={handleCopy}>
        Copy to Clipboard
      </button>
    </div>
  );
}
