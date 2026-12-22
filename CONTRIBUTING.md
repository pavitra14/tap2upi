# Contributing

Thanks for helping. Tap2Upi stays small on purpose, so please open an issue before a large change.

## Setup

```sh
npm install
npm run dev
npm test
```

## Guidelines

- **The library has no dependencies.** Keep `src/lib/upi.js` dependency-free and covered by tests in `tests/`.
- **The pay page has one job.** New options should make paying easier for the payer, not add settings.
- **Write for people.** Labels and errors say what happened and what to do, in plain words.
- **Accessibility is part of done.** Keyboard focus, screen reader labels, 44px+ touch targets, light and dark mode, and reduced motion.
- **Report real-phone results.** If a UPI app behaves differently from the docs, open an issue with the app, its version, the phone and what you saw.

## Pull requests

Run `npm test` and `npm run build` before you push. CI runs both.
