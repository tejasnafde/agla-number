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

- The app still uses Google's TEST ids (`app.json`, `src/ads.ts`). The owner has not approved the real ones.
- Upload key: Secret Manager `TN07_ANDROID_UPLOAD_KEYSTORES`, key `tambola`; `scripts/sign-aab.sh` reads it. Certificate SHA-256
  `8A:F8:3A:57:68:F4:35:26:43:56:74:AD:7A:5A:EE:76:36:35:B1:16:FD:B2:B2:EE:2C:F5:9C:B9:81:79:0D:40`.
- Apple: bundle id registered, record `VMV3TD588S`. No app record yet: it needs the Account Holder's web login.
- Name search: `docs/name-check.md`. Voices and their licence: `voice/README.md`.

## Done

- Dock build of `091fd50`: typecheck, tests, `D:\a\tambola-091fd50.apk` (test this one) and `.aab`. The bundle signs with
  `scripts/sign-aab.sh`; signing and `greenlight playscan --aab` (0 warnings, targetSdk 36) were run on `36470ed`, one commit earlier. It has TEST ad ids: rebuild before upload.
- Listing text `listing.json`; Play icon and feature graphic from `scripts/gen-icon.mjs`
  (original art; fonts Yatra One and Anek Latin, SIL Open Font License).

## Not done

- Nothing has run on a phone. Test on the Galaxy M30s only; never tap a real ad.
- Play app record: the owner ticks the declarations and clicks Create app.
- App Store app record, then an iPhone build on EAS.
- Privacy policy section `#agla-number` on tn07.dev (ads by Google, the feedback email, no account). `src/brand.ts` links the general page until then.
- Open source and font licence notices inside the app.
- Screenshots from the M30s, content rating (answer the simulated gambling question with care: numbers game, no stakes),
  data safety (ads: advertising id and device ids go to Google), ads declaration: yes, target audience: not children.
- `play-publisher@teejayproject` release access to this app only.
- After release: store links in `src/brand.ts` and AdMob, review notification emails.
