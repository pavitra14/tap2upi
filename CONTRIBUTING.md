# Contributing

Thanks for helping. Tap2Upi stays small on purpose, so please open an issue before a large change.

## Setup

```sh
npm install
npm run dev
npm test
```

Then open `/tests/browser/` on the dev server. It loads every page at phone and desktop width, in light and dark, and lists anything that scrolls sideways, is hard to read or breaks. Add `?show=/read` to look at one page at three widths.

## Guidelines

- **The library has no dependencies.** Keep `src/lib/upi.js` dependency-free and covered by tests in `tests/`.
- **The pay page has one job.** New options should make paying easier for the payer, not add settings.
- **Write for people.** Labels and errors say what happened and what to do, in plain words.
- **Accessibility is part of done.** Keyboard focus, screen reader labels, 44px+ touch targets, light and dark mode, and reduced motion.
- **Nothing people type goes to the server.** Keep details in the browser, or after the `#` in a link.
- **Report real-phone results.** If a UPI app behaves differently from the docs, open an issue with the app, its version, the phone and what you saw.

## UPI handles

The list in `src/handles.js` feeds the [handles page](https://tap2upi.pavitra.dev/handles) and the "Did you mean" hint.

- Add a row only when NPCI, a bank or the app itself says so on its own page. Other sites' lists disagree with each other, so they don't count.
- Add the page to `HANDLE_SOURCES` with today's date, or update the date if you checked an existing source again.
- A real handle that isn't in an official list, but gets a wrong hint, goes in `NOT_A_SLIP`.
- The hint must never block a link.

## Guides and pages

- Guides are Markdown files in `docs/guides`. They show on GitHub and on the site.
- Other pages are in `site/pages`. A page with an `example` line opens with the maker.
- Every rule, limit or fee needs a source in the list at the end, and a new `checked` date when you look at it again.
- The header, footer and maker live once, in `site/layout.js`.

## Pull requests

Run `npm test` and `npm run build` before you push. CI runs both.
