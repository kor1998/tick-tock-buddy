# Routine Buddy

A morning and bedtime checklist for a parent and child to do together. Tap a step when it is done, hear a spoken cheer, and start fresh the next day.

Built with React and Vite. No backend, no API keys at runtime: it is a static site, so it deploys anywhere. The live version runs on Vercel: https://tick-tock-buddy.vercel.app/ The voice is made with ElevenLabs ahead of time (see "Change the voice").

**Build walkthrough (screen recording, captions only):** [docs/build-walkthrough.webm](docs/build-walkthrough.webm)

![Routine Buddy on a phone: morning checklist with one step done](docs/screenshot.png)

## What is in v1

- Morning and bedtime checklists you can edit (add, remove, start over). Removing a step or starting over can be undone for 8 seconds, instead of asking for confirmation.
- Saved in the browser. Ticks reset automatically on a new calendar day; your steps are kept.
- Spoken cheers in an ElevenLabs voice (pre-generated clips, varied so it does not repeat), with an off switch. Falls back to the browser voice if the clips are missing.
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

CI runs lint, tests and build on every push. Vercel deploys `main` automatically.

## Change the voice

The cheers are MP3 clips in `src/voice/`, generated once with ElevenLabs. The app never calls ElevenLabs while running, so your key is never in the site.

1. Put your key in a local `.env` file (gitignored): `ELEVENLABS_API_KEY=...`
2. `node --env-file=.env scripts/make-voice.mjs` lists the voices on your account.
3. Add `ELEVENLABS_VOICE_ID=<id>` to `.env` and run the same command again to write the clips. Optional: `ELEVENLABS_MODEL_ID` (default `eleven_multilingual_v2`).
4. Commit the new files in `src/voice/`.

To change the wording, edit `CLIPS` in `scripts/make-voice.mjs` (and `NICE` in `src/App.jsx` if you add or remove "nice work" variants).

## Structure

- `scripts/make-voice.mjs`: one-off ElevenLabs clip generator.
- `src/routines.js`: pure state helpers (defaults, daily reset, safe load and save).
- `src/routines.test.js`: unit tests for those helpers.
- `src/App.jsx`: the interface, including the undo for destructive actions.

## How this was built

Written with Claude Code (AI-assisted), not entirely alone. Commits carry a `Co-Authored-By` trailer so AI-written parts are visible in the history.

This is a personal prototype, not an official TinyPal product.
