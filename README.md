# Routine Buddy

A morning and bedtime checklist for a parent and child to do together. Tap a step when it is done, hear a spoken cheer, and start fresh the next day.

Built with React and Vite. No backend, no API keys: it is a static site, so it deploys anywhere (GitHub Pages workflow included).

## What is in v1

- Morning and bedtime checklists you can edit (add, remove, start over).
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
npm run dev
```

## Structure

- `src/routines.js`: pure state helpers (defaults, daily reset, safe load and save).
- `src/App.jsx`: the interface.

## How this was built

Written with Claude Code (AI-assisted), not entirely alone. Commits carry a `Co-Authored-By` trailer so AI-written parts are visible in the history.

This is a personal prototype, not an official TinyPal product.
