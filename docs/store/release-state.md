# Release state: Agla Number 0.1.0 (versionCode 1)

Updated 2026-12-29. Read this first when you pick the release up again.

## Facts

- Package and bundle id: `app.tn07.aglanumber`. Store title: "Agla Number: Tambola Caller".
- Play account: the GlycoCare organisation account (see INFRA.md, "App store developer accounts").
- Play app record (draft, 2026-12-29): app id `4973362980098265353`, Game, Free, en-US, automatic protection on (Google's default).
  Dashboard: https://play.google.com/console/u/1/developers/6372180167942437023/app/4973362980098265353/app-dashboard
- AdMob (GlycoCare account, publisher `pub-8366452176995091`), created 2026-12-29:

| | App id | Banner `agla-banner` | Full screen `agla-after-game` |
|---|---|---|---|
| Android | `ca-app-pub-8366452176995091~2736197015` | `ca-app-pub-8366452176995091/6352008391` | `ca-app-pub-8366452176995091/5358490922` |
| iPhone | `ca-app-pub-8366452176995091~8615209659` | `ca-app-pub-8366452176995091/5968865013` | `ca-app-pub-8366452176995091/3718106192` |

- The owner approved the real ids on 2026-12-29. Release builds use them (`app.json`, `src/ads.ts`); development builds use Google's test units.
  For a phone, use `scripts/dock.sh apk`: it builds `tambola-<sha>-testads.apk` with test units (owner, 2026-12-29: test ads only on the M30s).
  `scripts/dock.sh aab` also leaves a `-REALADS.apk`; do not install that one.
- Upload key: Secret Manager `TN07_ANDROID_UPLOAD_KEYSTORES`, key `tambola`; `scripts/sign-aab.sh` reads it. Certificate SHA-256
  `8A:F8:3A:57:68:F4:35:26:43:56:74:AD:7A:5A:EE:76:36:35:B1:16:FD:B2:B2:EE:2C:F5:9C:B9:81:79:0D:40`.
- Apple: bundle id registered, record `VMV3TD588S`. No app record yet: it needs the Account Holder's web login.
- Name search: `docs/name-check.md`. Voices and their licence: `voice/README.md`.

## Done

- M30s test build: `D:\a\tambola-18943e0-testads.apk`; the compiled code has the test ads flag on.
- Dock build of `a4b9704`: typecheck, tests, store bundle `D:\a\tambola-a4b9704.aab` (the APK of the same name has real ads: do not install). The bundle signs with
  `scripts/sign-aab.sh`; `greenlight playscan --aab` found 0 warnings (targetSdk 36); the real Android ad ids are inside.
- Listing text `listing.json`; Play icon and feature graphic from `scripts/gen-icon.mjs`
  (original art; fonts Yatra One and Anek Latin, SIL Open Font License).
- Privacy policy `https://tn07.dev/privacy#agla-number` is live (tejasnafde.github.io PR 60, deployed by hand 2026-12-29).
- Settings > Licences. Run `scripts/licences.cjs` on dock again when a package is added.

## Not done

- Trademark search on IP India: nine searches pending, needs the owner (`docs/name-check.md`).
- Nothing has run on a phone. Test on the Galaxy M30s only; never tap a real ad.
- Play: listing, declarations and the bundle upload are still empty in the draft. Nothing goes to review until the owner says go.
- App Store app record, then an iPhone build on EAS.
- Screenshots from the M30s, content rating (answer the simulated gambling question with care: numbers game, no stakes),
  data safety (ads: advertising id and device ids go to Google), ads declaration: yes, target audience: not children.
- `play-publisher@teejayproject` release access to this app only.
- After release: store links in `src/brand.ts` and AdMob, review notification emails.
