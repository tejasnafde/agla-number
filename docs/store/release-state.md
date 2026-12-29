# Release state: Agla Number 1.0.0 (versionCode 1)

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
- Apple: app record `6853745244` (SKU `aglanumber-ios`, created 2026-12-29), bundle id record `VMV3TD588S`, version `e9eded43-66a8-4e20-b877-6c36435aee9c`.
- Name search: `docs/name-check.md`. Voices and their licence: `voice/README.md`.

## Done (2026-12-29)

- **Galaxy M30s test** with `tambola-cfc60d2-testads.apk` (Android 11, font scale 1.1; test ads). Passed: calling by tap and by itself, the four voices,
  resume after a force-stop and after an app update, board, room view, claims (win, false claim, late claim), paper claims, ticket codes, sharing
  (cancelled), results, one full-screen test ad after a game, Hindi menus, feedback mail, privacy link, Licences.
  Fixed on the way: Hindi vowel signs cut off, the keyboard over the name field, digits high in the coin, status bar colour, bottom buttons under
  the navigation bar.
  **Not tested:** no network, a real incoming call, the review prompt at game 3 (Play shows it only to store installs), any iPhone.
  Nobody has judged how natural the Hindi voices sound.
- **Play draft:** privacy policy, ads, sign-in, target audience 18 and over (the owner has not confirmed this), data safety (`data-safety.csv`), advertising id, category Board,
  contact email, listing text, icon, feature graphic, seven screenshots (`shots/`). Read back after a reload.
  An upload to the asset library is not enough: "Attach to listing", then "Save as draft".
- **App Store draft:** version 1.0.0 with manual release, text, keywords, categories Board and Family, copyright, price free, seven screenshots
  (`shots-ios/`, from the browser build of the same code: no iPhone has run the app). The support link is the privacy page; it shows a contact address.
- Privacy policy `https://tn07.dev/privacy#agla-number` is live. Settings > Licences: run `scripts/licences.cjs` on dock again when a package is added.
- Pictures: `scripts/gen-icon.mjs` and `scripts/gen-shots.mjs` (original art; Yatra One and Anek Latin, SIL Open Font License).

## Not done

Owner decides:
- "Go" for review, on each store. Nothing has been sent.
- Play content rating (IARC terms; answer the simulated gambling question with care: numbers game, no stakes), the AI-made asset label, the audience.
- Trademark search on IP India: nine searches (`docs/name-check.md`).
- An iPhone build on EAS (not approved yet).

Then:
- Store bundle from `cfc60d2` or later: sign, `greenlight playscan --aab`, upload as a draft internal release. `a4b9704.aab` is too old.
- App Store: age rating, App Privacy (map from `data-safety.csv`), content rights, countries (China mainland needs extra filings), review contact with phone.
- `play-publisher@teejayproject` release access to this app only.
- After release: store links in `src/brand.ts` and AdMob, review notification emails.
