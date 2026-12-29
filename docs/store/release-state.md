# Release state: Agla Number 0.1.0 (versionCode 1)

Updated 2026-12-29. Read this first when you pick the release up again.

## Facts

- Package and bundle id: `app.tn07.aglanumber`. Store title: "Agla Number: Tambola Caller".
- Play account: the GlycoCare organisation account (see INFRA.md, "App store developer accounts").
- AdMob (GlycoCare account, publisher `pub-8366452176995091`), created 2026-12-29:

| | App id | Banner `agla-banner` | Full screen `agla-after-game` |
|---|---|---|---|
| Android | `ca-app-pub-8366452176995091~2736197015` | `ca-app-pub-8366452176995091/6352008391` | `ca-app-pub-8366452176995091/5358490922` |
| iPhone | `ca-app-pub-8366452176995091~8615209659` | `ca-app-pub-8366452176995091/5968865013` | `ca-app-pub-8366452176995091/3718106192` |

- The owner approved the real ids on 2026-12-29. Release builds use them (`app.json`, `src/ads.ts`); development builds use Google's test units.
  So a release APK shows real ads on any phone that is not a registered AdMob test device: install it on the M30s only.
- Upload key: Secret Manager `TN07_ANDROID_UPLOAD_KEYSTORES`, key `tambola`; `scripts/sign-aab.sh` reads it. Certificate SHA-256
  `8A:F8:3A:57:68:F4:35:26:43:56:74:AD:7A:5A:EE:76:36:35:B1:16:FD:B2:B2:EE:2C:F5:9C:B9:81:79:0D:40`.
- Apple: bundle id registered, record `VMV3TD588S`. No app record yet: it needs the Account Holder's web login.
- Name search: `docs/name-check.md`. Voices and their licence: `voice/README.md`.

## Done

- Dock build of `b987e82`: typecheck, tests, `D:\a\tambola-b987e82.apk` (M30s only: real ads) and `.aab`. The bundle signs with
  `scripts/sign-aab.sh`; `greenlight playscan --aab` found 0 warnings (targetSdk 36); the real Android ad ids are inside.
- Listing text `listing.json`; Play icon and feature graphic from `scripts/gen-icon.mjs`
  (original art; fonts Yatra One and Anek Latin, SIL Open Font License).
- Settings > Licences. Run `scripts/licences.cjs` on dock again when a package is added.

## Not done

- Nothing has run on a phone. Test on the Galaxy M30s only; never tap a real ad.
- Play app record: the owner ticks the declarations and clicks Create app.
- App Store app record, then an iPhone build on EAS.
- Privacy policy section `#agla-number`: tejasnafde.github.io PR 60, stacked on PR 59. Merge 59, retarget 60 to `main`, merge.
- Screenshots from the M30s, content rating (answer the simulated gambling question with care: numbers game, no stakes),
  data safety (ads: advertising id and device ids go to Google), ads declaration: yes, target audience: not children.
- `play-publisher@teejayproject` release access to this app only.
- After release: store links in `src/brand.ts` and AdMob, review notification emails.
