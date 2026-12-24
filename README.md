# Routine Buddy

A morning and bedtime checklist for a parent and child to do together. Tap a step when it is done, hear a spoken cheer, and start fresh the next day.

Built with React and Vite. No backend, no API keys: it is a static site, so it deploys anywhere (GitHub Pages workflow included).

![Routine Buddy on a phone: morning checklist with one step done](docs/screenshot.png)

## What is in v1

- Morning and bedtime checklists you can edit (add, remove, start over). Removing a step or starting over can be undone for 8 seconds, instead of asking for confirmation.
- Saved in the browser. Ticks reset automatically on a new calendar day; your steps are kept.
- Spoken cheers using the browser voice, with an off switch.
- Keyboard and screen reader support (`checkbox` and `radiogroup` roles, live progress text), 44px touch targets, reduced motion respected.
- Corrupt or old saved data falls back to defaults instead of crashing.

## What I left out to ship

- Accounts and sync across devices.
- More than one child, or a different routine for each weekday.
- Reminders and notifications.
- Rewards, streaks and photos.
- Usage analytics.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run lint
npm test         # unit tests for the state logic: daily reset, corrupt data, save and load
npm run build
```

CI runs lint, tests and build on every push, and deploys `main` to GitHub Pages. One-time setup in the repo: Settings, Pages, Source: GitHub Actions.

## Structure

- `src/routines.js`: pure state helpers (defaults, daily reset, safe load and save).
- `src/routines.test.js`: unit tests for those helpers.
- `src/App.jsx`: the interface, including the undo for destructive actions.

## How this was built

Written with Claude Code (AI-assisted), not entirely alone. Commits carry a `Co-Authored-By` trailer so AI-written parts are visible in the history.

This is a personal prototype, not an official TinyPal product.
