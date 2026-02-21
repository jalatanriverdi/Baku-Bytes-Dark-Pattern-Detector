export type PatternCategory =
  | 'urgency'
  | 'scarcity'
  | 'forced_continuity'
  | 'consent'
  | 'hidden_action'
  | 'roach_motel'
  | 'social_proof'
  | 'misleading'
  | 'confirmshaming'
  | 'countdown';

export interface DetectionRule {
  id: string;
  category: PatternCategory;
  name: string;
  description: string;
  psychology: string;
  regex?: RegExp;
  keywords?: string[];
  severity: number;
}

export const URGENCY_RULES: DetectionRule[] = [
  {
    id: 'urgency-act-now',
    category: 'urgency',
    name: 'Act now language',
    description: 'Text pressures immediate action without a real deadline.',
    psychology: 'Creates time pressure to bypass careful decision-making (urgency bias).',
    regex: /\b(act\s+now|buy\s+now|order\s+now|sign\s+up\s+now|don'?t\s+miss|hurry|limited\s+time|grab\s+(it|yours)|rush|while\s+supplies\s+last)\b/gi,
    severity: 70,
  },
  {
    id: 'urgency-expires',
    category: 'urgency',
    name: 'Offer expires / countdown',
    description: 'Suggests an artificial deadline for the offer.',
    psychology: 'Fake scarcity of time triggers loss aversion and FOMO.',
    regex: /\b(offer\s+expires?|expires?\s+in|ends?\s+in|only\s+\d+\s*(hours?|minutes?|days?|seconds?)\s*left|countdown|deadline|flash\s+sale|deal\s+ends?)\b/gi,
    severity: 75,
  },
  {
    id: 'urgency-today',
    category: 'urgency',
    name: 'Today-only pressure',
    description: 'Restricts offer to "today" to force quick commitment.',
    psychology: 'Anchors the user to an arbitrary time window to increase conversion.',
    regex: /\b(today\s+only|last\s+chance\s+today|before\s+midnight|once-in-a-lifetime|don'?t\s+wait|won'?t\s+last)\b/gi,
    severity: 65,
  },
];

export const SCARCITY_RULES: DetectionRule[] = [
  {
    id: 'scarcity-stock',
    category: 'scarcity',
    name: 'Low stock / only X left',
    description: 'Claims limited availability (often unverifiable).',
    psychology: 'Scarcity bias: people value things more when supply appears limited.',
    regex: /\b(only\s+\d+\s*left|just\s+\d+\s*left|only\s+\d+\s+in\s+stock|low\s+stock|selling\s+fast|almost\s+gone|running\s+out|limited\s+availability)\b/gi,
    severity: 80,
  },
  {
    id: 'scarcity-other-buyers',
    category: 'scarcity',
    name: 'Others viewing / bought',
    description: 'Suggests others are competing for the same item.',
    psychology: 'Social proof + scarcity: fear of missing out on what others want.',
    regex: /\b(\d+\s*people\s+(viewing|watching|looking|are\s+looking)|(\d+\s*)?(bought|sold|purchased)\s+in\s+the\s+last|someone\s+(in|from)\s+\w+\s+just\s+bought)\b/gi,
    severity: 60,
  },
];

export const CONSENT_RULES: DetectionRule[] = [
  {
    id: 'consent-prechecked',
    category: 'consent',
    name: 'Pre-checked consent box',
    description: 'Checkbox for marketing or terms is already checked.',
    psychology: 'Default bias: users often leave defaults unchanged, leading to unintended consent.',
    severity: 85,
  },
  {
    id: 'consent-bundled',
    category: 'consent',
    name: 'Bundled consent',
    description: 'One checkbox for multiple consents (e.g. terms + marketing).',
    psychology: 'Forces all-or-nothing choice; users may consent to more than they intend.',
    severity: 70,
  },
];

export const HIDDEN_ACTION_RULES: DetectionRule[] = [
  {
    id: 'hidden-unsubscribe',
    category: 'hidden_action',
    name: 'Hidden unsubscribe',
    description: 'Unsubscribe or cancel link is hard to find or de-emphasized.',
    psychology: 'Sludge: friction and hiding reduce the likelihood of opting out.',
    keywords: ['unsubscribe', 'opt out', 'cancel', 'manage preferences'],
    severity: 90,
  },
  {
    id: 'hidden-small-text',
    category: 'hidden_action',
    name: 'Important info in tiny text',
    description: 'Critical terms or pricing in very small or low-contrast text.',
    psychology: 'Information hiding: users don\'t read fine print, so they miss key commitments.',
    severity: 85,
  },
];

export const ROACH_MOTEL_RULES: DetectionRule[] = [
  {
    id: 'roach-cancel-hard',
    category: 'roach_motel',
    name: 'Cancellation friction',
    description: 'Cancelling requires phone call, long form, or multiple steps.',
    psychology: 'Roach motel: easy to get in, deliberately hard to get out.',
    keywords: ['call to cancel', 'cancel by phone', 'contact support to cancel'],
    severity: 88,
  },
];

export const SOCIAL_PROOF_RULES: DetectionRule[] = [
  {
    id: 'social-fake-reviews',
    category: 'social_proof',
    name: 'Potentially fake social proof',
    description: 'Vague or over-the-top testimonials ("Best ever!", "Changed my life!").',
    psychology: 'Authority and social proof can be fabricated to influence trust.',
    regex: /\b(#1\s*(best|selling)|best\s+in\s+the\s+world|changed\s+my\s+life|miracle|as\s+seen\s+on\s+tv|celebrities?\s+love|doctor\s+recommended)\b/gi,
    severity: 50,
  },
];

export const CONFIRMSHAMING_RULES: DetectionRule[] = [
  {
    id: 'confirmshaming-decline',
    category: 'confirmshaming',
    name: 'Confirmshaming',
    description: 'Decline option uses guilt-trip language to shame the user into accepting.',
    psychology: 'Confirmshaming uses social embarrassment so users avoid the "shameful" option.',
    regex: /\b(no\s+thanks?,?\s*i\s+(don'?t|hate|prefer\s+not)|i\s+don'?t\s+(want|like|need)\s+(to\s+)?(save|saving|earn|get)|i('?d)?\s+rather\s+(pay|not\s+save)|not?\s+interested\s+in\s+saving|i\s+hate\s+saving|leave\s+money\s+on\s+the\s+table)\b/gi,
    severity: 82,
  },
];

export const FORCED_CONTINUITY_RULES: DetectionRule[] = [
  {
    id: 'forced-continuity',
    category: 'forced_continuity',
    name: 'Forced continuity / auto-charge',
    description: 'Free trial converts automatically to paid subscription.',
    psychology: 'Default bias + inertia: users forget to cancel and get charged unexpectedly.',
    regex: /\b(free\s+trial.{0,30}(auto|charged|billed|billing)|card\s+will\s+be\s+(charged|billed)\s+auto|automatically\s+(charged|billed|renew)|auto[\s-]renew|after\s+(your\s+)?trial\s+ends?)\b/gi,
    severity: 78,
  },
];

export const COUNTDOWN_RULES: DetectionRule[] = [
  {
    id: 'countdown-timer',
    category: 'countdown',
    name: 'Misleading countdown timer',
    description: 'A ticking timer that resets on page refresh — not a real deadline.',
    psychology: 'Fake deadlines exploit urgency bias and loss aversion to rush decisions.',
    severity: 85,
  },
];

export const ALL_RULES: DetectionRule[] = [
  ...URGENCY_RULES,
  ...SCARCITY_RULES,
  ...CONSENT_RULES,
  ...HIDDEN_ACTION_RULES,
  ...ROACH_MOTEL_RULES,
  ...SOCIAL_PROOF_RULES,
  ...CONFIRMSHAMING_RULES,
  ...FORCED_CONTINUITY_RULES,
  ...COUNTDOWN_RULES,
];

export function getCategoryEmoji(category: PatternCategory): string {
  const emojis: Record<PatternCategory, string> = {
    urgency: '\u23F0',
    scarcity: '\uD83D\uDCE6',
    forced_continuity: '\uD83D\uDCB3',
    consent: '\u2611\uFE0F',
    hidden_action: '\uD83D\uDD75\uFE0F',
    roach_motel: '\uD83E\uDEB3',
    social_proof: '\uD83D\uDC65',
    misleading: '\u26A0\uFE0F',
    confirmshaming: '\uD83D\uDE22',
    countdown: '\u23F1\uFE0F',
  };
  return emojis[category] ?? '\u26A0\uFE0F';
}

export function getCategoryLabel(category: PatternCategory): string {
  const labels: Record<PatternCategory, string> = {
    urgency: 'Urgency Bias',
    scarcity: 'Scarcity Bias',
    forced_continuity: 'Forced Continuity',
    consent: 'Default / Consent Bias',
    hidden_action: 'Sludge / Friction',
    roach_motel: 'Roach Motel',
    social_proof: 'Social Proof',
    misleading: 'Misleading Design',
    confirmshaming: 'Confirmshaming',
    countdown: 'Fake Deadline',
  };
  return labels[category] ?? category;
}
