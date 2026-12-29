# Agla Number: Tambola caller

Offline Expo + TypeScript app: one phone calls the numbers for a family Tambola night, speaks them in English and Hindi, makes
tickets and checks claims. For fun only: no money, stakes, entry fees or prizes in the app or its copy.

- `src/logic.ts` game rules, no React. `src/logic.test.ts` tests every ticket the app can make.
- `src/store.ts` screen, settings and the running game. Each number is saved before it is shown or spoken.
- `src/screens/Call.tsx` the calling screen. `src/sound.ts` effects and the caller.
- `src/voices/index.ts` is written by `voice/pack.py`. To swap a voice, change that script; no game code changes.
- `src/ads.ts` real ad units in store builds, Google's test units in development and test builds. No ads on calling, claim, win or player ticket screens.
- `design/` the approved prototype and design plan. `voice/README.md` voice source and licence.

Nothing is installed or built on the Mac. The full type check, the tests and the builds run on GitHub Actions: start `build-android` or `build-ios` by hand.
`src/telemetry.ts`, `src/ErrorBoundary.tsx`, `firebase.json`, `app.config.js` and the workflows are shared with Nautanki: fix a fault in both.
