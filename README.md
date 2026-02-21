# Dark Pattern Detector

A Chrome extension that detects manipulative UX patterns (dark patterns) on websites: fake urgency, hidden unsubscribe, pre-checked consent, scarcity language, roach motel patterns, and more.

## Features

- **Live page scan** when you open the popup on any tab
- **Darkness Score** (0–100) for manipulation risk
- **Highlighting** of suspicious elements (pre-checked checkboxes, tiny text, de-emphasized unsubscribe links)
- **Rule-based + DOM detection**: regex for urgency/scarcity language, DOM scan for consent and hidden actions
- **Psychological explanations** for each finding (e.g. “Scarcity bias”, “Default bias”)

## Install (Chrome)

1. **Build the extension**
   ```bash
   npm install
   npm run build
   ```
2. **Add icons** (optional): place `icon16.png`, `icon48.png`, `icon128.png` in `public/icons/`. If missing, Chrome uses a default icon.
3. Open **chrome://extensions**, enable **Developer mode**, click **Load unpacked**, and select the **`dist`** folder.

## Development

- `npm run dev` — watch build (reload extension after changes).
- `npm run build` — single production build.

## Usage

1. Go to any webpage (e.g. a shop or signup page).
2. Click the extension icon.
3. The popup runs a scan, shows the **Darkness Score** and a list of **Detected** patterns with short explanations.
4. Suspicious elements on the page are **highlighted** in red. Use **Clear highlights** in the popup to remove them.

## What it detects (MVP)

| Category        | Examples |
|----------------|----------|
| **Urgency**    | “Act now”, “Offer expires in”, “Limited time” |
| **Scarcity**   | “Only X left”, “Low stock”, “X people viewing” |
| **Consent**    | Pre-checked “I agree to marketing” checkboxes |
| **Hidden**     | Unsubscribe/cancel in tiny or grey text |
| **Roach motel**| “Call to cancel”, “Contact support to cancel” |
| **Social proof**| “#1 best”, “Changed my life” style copy |

## Tech stack

- **Chrome Extension** (Manifest V3)
- **React** (popup UI)
- **TypeScript**
- **Vite** (build: popup + content script + background)

## Optional: AI classifier

The project is set up so you can add an optional LLM step (e.g. OpenAI/Claude) in the background script to classify text as “manipulative” or not. For the hackathon MVP, rule-based + DOM detection is enough.

## License

MIT
