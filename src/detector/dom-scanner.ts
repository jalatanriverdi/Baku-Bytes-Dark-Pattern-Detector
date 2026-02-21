import type { DetectionRule } from './rules';
import { CONSENT_RULES, HIDDEN_ACTION_RULES, ROACH_MOTEL_RULES, CONFIRMSHAMING_RULES, COUNTDOWN_RULES } from './rules';

export interface DOMFinding {
  rule: DetectionRule;
  element: Element;
  snippet: string;
  reason: string;
}

const SMALL_FONT_THRESHOLD_PX = 11;
const LOW_CONTRAST_OPACITY = 0.5;

function getComputedFontSize(el: Element): number {
  const style = window.getComputedStyle(el);
  const fontSize = style.fontSize;
  if (fontSize.endsWith('px')) return parseFloat(fontSize);
  if (fontSize.endsWith('rem')) return parseFloat(fontSize) * 16;
  return 14;
}

function isVisuallyHidden(el: Element): boolean {
  const style = window.getComputedStyle(el);
  if (style.display === 'none') return true;
  if (style.visibility === 'hidden') return true;
  if (style.opacity === '0') return true;
  if (parseFloat(style.opacity) < 0.1) return true;
  const rect = el.getBoundingClientRect();
  if (rect.width < 1 || rect.height < 1) return true;
  return false;
}

function getVisibleText(el: Element, maxLen = 200): string {
  const text = el.textContent?.trim() ?? '';
  return text.length > maxLen ? text.slice(0, maxLen) + '\u2026' : text;
}

export function findPreCheckedConsent(root: Document | Element): DOMFinding[] {
  const findings: DOMFinding[] = [];
  const rule = CONSENT_RULES.find((r) => r.id === 'consent-prechecked');
  if (!rule) return findings;

  const checkboxes = root.querySelectorAll(
    'input[type="checkbox"]:checked, input[type="checkbox"][checked]'
  );

  checkboxes.forEach((el) => {
    const input = el as HTMLInputElement;
    const label = input.id
      ? root.querySelector(`label[for="${input.id}"]`)
      : input.closest('label');
    const labelText = (label?.textContent ?? '').toLowerCase();
    const nearbyText = input.parentElement?.textContent?.toLowerCase() ?? '';
    const combined = labelText + ' ' + nearbyText;
    if (
      /agree|terms|privacy|marketing|newsletter|subscribe|accept|consent|opt\s*in|third.?party|advertising|promotional/.test(
        combined
      )
    ) {
      findings.push({
        rule,
        element: input,
        snippet: getVisibleText(input.parentElement ?? input, 80),
        reason: 'Pre-checked consent checkbox',
      });
    }
  });

  return findings;
}

export function findHiddenOrTinyText(root: Document | Element): DOMFinding[] {
  const findings: DOMFinding[] = [];
  const rule = HIDDEN_ACTION_RULES.find((r) => r.id === 'hidden-small-text');
  if (!rule) return findings;

  const walker = document.createTreeWalker(
    root instanceof Document ? root.body : root,
    NodeFilter.SHOW_ELEMENT,
    {
      acceptNode(node) {
        const el = node as Element;
        if (['SCRIPT', 'STYLE', 'NOSCRIPT'].includes(el.tagName))
          return NodeFilter.FILTER_REJECT;
        const fontSize = getComputedFontSize(el);
        const style = window.getComputedStyle(el);
        const opacity = parseFloat(style.opacity);
        if (fontSize <= SMALL_FONT_THRESHOLD_PX && el.textContent?.trim()) {
          return NodeFilter.FILTER_ACCEPT;
        }
        if (opacity < LOW_CONTRAST_OPACITY && opacity > 0 && el.textContent?.trim()) {
          return NodeFilter.FILTER_ACCEPT;
        }
        return NodeFilter.FILTER_SKIP;
      },
    }
  );

  const seen = new Set<Element>();
  let node: Element | null = walker.nextNode() as Element | null;
  while (node) {
    const directText = [...node.childNodes].filter(
      (n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim()
    ).length;
    if (directText > 0 || node.childElementCount === 0) {
      const text = getVisibleText(node, 120);
      if (text && !seen.has(node)) {
        seen.add(node);
        findings.push({
          rule,
          element: node,
          snippet: text,
          reason: `Very small or low-contrast text (${getComputedFontSize(node).toFixed(0)}px)`,
        });
      }
    }
    node = walker.nextNode() as Element | null;
  }

  return findings.slice(0, 5);
}

export function findHiddenUnsubscribe(root: Document | Element): DOMFinding[] {
  const findings: DOMFinding[] = [];
  const rule = HIDDEN_ACTION_RULES.find((r) => r.id === 'hidden-unsubscribe');
  if (!rule) return findings;

  const links = root.querySelectorAll('a[href]');
  const keywords = ['unsubscribe', 'opt out', 'opt-out', 'cancel', 'manage preferences', 'email preferences'];

  links.forEach((el) => {
    const a = el as HTMLAnchorElement;
    const text = (a.textContent ?? '').toLowerCase();
    const href = (a.getAttribute('href') ?? '').toLowerCase();
    const matches = keywords.some(
      (k) => text.includes(k) || href.includes(k.replace(/\s/g, ''))
    );
    if (!matches) return;

    const fontSize = getComputedFontSize(a);
    const style = window.getComputedStyle(a);
    const isSmall = fontSize <= SMALL_FONT_THRESHOLD_PX;
    const isLowContrast =
      style.color === 'rgb(128, 128, 128)' ||
      parseFloat(style.opacity) < 0.7;
    if (isSmall || isLowContrast || isVisuallyHidden(a)) {
      findings.push({
        rule,
        element: a,
        snippet: text.slice(0, 60),
        reason: 'Unsubscribe/cancel link is small or de-emphasized',
      });
    }
  });

  return findings;
}

export function findRoachMotel(root: Document | Element): DOMFinding[] {
  const findings: DOMFinding[] = [];
  const rule = ROACH_MOTEL_RULES.find((r) => r.id === 'roach-cancel-hard');
  if (!rule) return findings;

  const body = root instanceof Document ? root.body : root;
  const text = (body as HTMLElement).innerText ?? '';
  if (
    /call\s+to\s+cancel|cancel\s+by\s+phone|phone\s+to\s+cancel|contact\s+(support|us)\s+to\s+cancel/i.test(text)
  ) {
    const walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT);
    let node: Node | null = walker.nextNode();
    while (node) {
      const content = node.textContent ?? '';
      if (
        /call\s+to\s+cancel|cancel\s+by\s+phone|contact\s+(support|us)\s+to\s+cancel/i.test(content)
        && node.parentElement
      ) {
        findings.push({
          rule,
          element: node.parentElement,
          snippet: content.trim().slice(0, 100),
          reason: 'Cancellation requires phone or extra steps',
        });
        break;
      }
      node = walker.nextNode();
    }
  }

  return findings;
}

/** Detect confirmshaming: buttons/links with guilt-trip decline language */
export function findConfirmshaming(root: Document | Element): DOMFinding[] {
  const findings: DOMFinding[] = [];
  const rule = CONFIRMSHAMING_RULES[0];
  if (!rule) return findings;

  const clickables = root.querySelectorAll('button, a, [role="button"], .btn-no, [class*="decline"], [class*="dismiss"]');
  const pattern = /no\s+thanks|i\s+don'?t\s+(want|like|need)|i('?d)?\s+rather\s+(pay|not)|not?\s+interested|i\s+hate\s+saving|leave\s+money|don'?t\s+like\s+saving/i;

  clickables.forEach((el) => {
    const text = (el.textContent ?? '').trim();
    if (pattern.test(text)) {
      findings.push({
        rule,
        element: el,
        snippet: text.slice(0, 100),
        reason: 'Decline button uses guilt-trip language',
      });
    }
  });

  return findings;
}

/** Detect fake countdown timers (elements with changing numeric content) */
export function findCountdownTimers(root: Document | Element): DOMFinding[] {
  const findings: DOMFinding[] = [];
  const rule = COUNTDOWN_RULES[0];
  if (!rule) return findings;

  const body = root instanceof Document ? root.body : root;
  const allEls = body.querySelectorAll('*');
  const timerPattern = /\d{1,2}:\d{2}(:\d{2})?/;

  allEls.forEach((el) => {
    const directText = [...el.childNodes]
      .filter((n) => n.nodeType === Node.TEXT_NODE)
      .map((n) => n.textContent ?? '')
      .join('');
    if (timerPattern.test(directText.trim())) {
      const tag = el.tagName.toLowerCase();
      const classes = el.className?.toString() ?? '';
      const id = el.id ?? '';
      const combined = `${tag} ${classes} ${id} ${directText}`.toLowerCase();
      if (
        /timer|countdown|clock|expire|ends?\s+in|deal|offer|hurry/.test(combined) ||
        timerPattern.test(directText.trim())
      ) {
        findings.push({
          rule,
          element: el,
          snippet: directText.trim().slice(0, 60),
          reason: 'Countdown timer detected — may reset on refresh',
        });
      }
    }
  });

  // Dedupe: keep only the most specific (deepest) elements
  const filtered = findings.filter((f, _i, arr) => {
    return !arr.some((other) => other !== f && f.element.contains(other.element));
  });

  return filtered.slice(0, 3);
}

export function runDOMScans(root: Document | Element): DOMFinding[] {
  return [
    ...findPreCheckedConsent(root),
    ...findHiddenOrTinyText(root),
    ...findHiddenUnsubscribe(root),
    ...findRoachMotel(root),
    ...findConfirmshaming(root),
    ...findCountdownTimers(root),
  ];
}
