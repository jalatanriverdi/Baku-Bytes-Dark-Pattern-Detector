export interface ContentScanResult {
  url: string;
  darknessScore: number;
  timestamp?: number;
  textFindings: Array<{
    ruleName: string;
    category: string;
    psychology: string;
    match: string;
    context: string;
    severity: number;
  }>;
  domFindings: Array<{
    ruleName: string;
    category: string;
    psychology: string;
    snippet: string;
    reason: string;
    severity: number;
    index: number;
  }>;
  summary: string[];
  categoryCounts?: Record<string, number>;
}

export interface HistoryEntry {
  url: string;
  darknessScore: number;
  timestamp: number;
  summary: string[];
  totalFindings: number;
}
