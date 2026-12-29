# Tambola caller (working title: Nabbe)

Offline Expo + TypeScript app: one phone calls the numbers for a family Tambola night, speaks them in English and Hindi, makes
tickets and checks claims. For fun only: no money, stakes, entry fees or prizes in the app or its copy.

- `src/logic.ts` game rules, no React. `src/logic.test.ts` tests every ticket the app can make.
- `src/store.ts` screen, settings and the running game. Each number is saved before it is shown or spoken.
- `src/screens/Call.tsx` the calling screen. `src/sound.ts` effects and the caller.
- `src/voices/index.ts` is written by `voice/pack.py`. To swap a voice, change that script; no game code changes.
- `src/ads.ts` Google's test ad units until the owner approves real ones. No ads on calling, claim, win or player ticket screens.
- `design/` the approved prototype and design plan. `voice/README.md` voice source and licence.

Nothing is installed or built on the Mac. Type check, tests and Android builds run on dock:
`lockf -t 7200 /tmp/sb-dock-gate.lock scripts/dock.sh check` (or `apk`).
