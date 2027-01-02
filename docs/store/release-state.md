# Release state: Agla Number 1.0.0 (versionCode 1)

Updated 2026-12-30. Read this first when you pick the release up again.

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

- European consent message "Agla Number consent" (2026-12-30): published for both apps, English, policy link `https://tn07.dev/privacy/#agla-number`, "Do not consent" on in every listed
  country, close button off, no IDFA explainer. Not yet seen on a phone.
- The owner approved the real ids on 2026-12-29. Release builds use them (`app.json`, `src/ads.ts`); development builds use Google's test units.
  For a phone, use the `aglanumber-apk` artifact of the `build-android` workflow: test ad units and a test crash row (owner, 2026-12-29: test ads only on the M30s).
- **Builds:** GitHub Actions, started by hand: `build-android` and `build-ios`, copied from Nautanki. Firebase project `teejayproject`, both apps named Agla Number; the config files are the
  repository secrets `GOOGLE_SERVICES_JSON_B64` and `GOOGLE_SERVICE_INFO_PLIST_B64`. The `release` environment (main only, the owner approves each run, admins cannot skip it) holds the
  six signing secrets (2026-12-30), copied from Nautanki's setup. App Store profile "Agla Number App Store" `6C9RD3XJXC`, valid to 2027-10-04, certificate `R3KKBS2H3G`.
  Signed iPhone run: `gh workflow run build-ios.yml -f upload=true`, then the owner approves it. The build shows REAL ads: never tap one.
- **iPhone build 1 (1.0.0) is in TestFlight** (2026-12-30): commit `fe14cbd`, run 52699475796, approved by the owner. Apple: `VALID`, ready for internal testing, expires 2027-03-30.
  Attached to version 1.0.0 (2027-01-02, read back). The coordinating chat made the outside group "Agla Number testers"; Apple approved the beta review. Not sent to store review.
  The next upload needs a higher `buildNumber`.
  Apple's warning 90725: from April 2027 uploads need the iOS 27 SDK (Xcode 27); this build used 26.5.
- `react-native-purchases` is pinned to 11.1.1: the 12.x line needs a pod that is not on CocoaPods (Nautanki, 2026-12-30).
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
- **Play draft:** privacy policy, ads, sign-in, target audience 13-15, 16-17 and 18+ (owner, 2026-12-29; not under 13: Families policy), data safety (`data-safety.csv`), advertising id, category Board,
  contact email, listing text, icon, feature graphic, seven screenshots (`shots/`). Final Save done; the icon and feature
  graphic carry the AI label (owner said yes), the screenshots do not. Ads are capped at rating G in `src/ads.ts`.
  An upload to the asset library is not enough: "Attach to listing", then "Save as draft".
- **App Store draft:** version 1.0.0 with manual release, text, keywords, categories Board and Family, copyright, price free, seven screenshots
  (`shots-ios/`, from the browser build of the same code: no iPhone has run the app). The support link is the privacy page; it shows a contact address.
- Privacy policy `https://tn07.dev/privacy#agla-number` is live. Settings > Licences: run `scripts/licences.cjs` on dock again when a package is added.
- Pictures: `scripts/gen-icon.mjs` and `scripts/gen-shots.mjs` (original art; Yatra One and Anek Latin, SIL Open Font License).

## Phone check of the test build (Galaxy M30s, 2026-12-30)

`2e7b5ae`, test-ads APK of run 52603904086, installed over the build of 29 December; settings and tickets were kept.
Passed: a full game (90 numbers, each once) by itself and by tap; pause, also when the app is left; say again; all four voices play; board; room view; a force-stop at 41 numbers
and back; claims from the app (right, wrong, late, the same prize twice) and from a paper ticket (right, wrong); results; ticket codes (right, wrong), marking, the share picture;
ticket sum `2fa90b77`; Hindi menus; feedback, problem report, privacy page, Licences; the price from Play (INR 99); banner and full-screen test ads; the rating prompt in place of
the ad after game 3; analytics uploads; the test crash and its upload.
A purchase stops with "item could not be found" in a sideloaded build: test it from the internal track. Not tested: no network, the consent form (it shows only in Europe), how the voices sound.
There is no list of past games in the app: the board and the results are the only history.

## Remove ads (owner, 2026-12-29: in the first release)

- One-time purchase, removes the banner and the full-screen ad, unlocks nothing else. Code: `src/purchases.ts`, rules and tests in
  `src/logic.ts`; rows in Settings and a link on the results. Hidden until the store gives a price.
- RevenueCat (free plan): project `e2a6bc56`, Play app `app33c649294f`, entitlement `no_ads`, product `aglanumber_remove_ads` (non-consumable),
  offering `default` with the lifetime package. The public Android key is in `app.json`.
- App Store Connect: product `6853766831`, English and Hindi, base country United States. Review screenshot `iap-review.png` uploaded 2027-01-02 (the real Settings screen on the M30s,
  without the Android bars and the ad). Apple still says `MISSING_METADATA`: no countries are set for the purchase.
- **Prices (approved by the owner, 2026-12-30).** No launch discount. The app shows only the store's own price text; never write a price in code, listing text or screenshots.

| Country | App Store (saved and read back 2026-12-30) | Google Play (saved and read back 2026-12-30) |
|---|---|---|
| United States | USD 2.99, base | USD 2.99, base |
| India | INR 99, by hand | INR 99, by hand |
| UK, euro countries, Canada | GBP 2.99, EUR 2.99, CAD 3.99, automatic | the same, by hand |
| Australia, UAE, Singapore | AUD 4.99, AED 12.99, SGD 3.98, automatic | the same, by hand |
| Pakistan, Indonesia, Brazil | PKR 300, IDR 19,000, BRL 9.90, by hand | the same, by hand |
| Nepal | USD 0.99, by hand | USD 0.99, by hand (Play uses USD there) |
| Bangladesh | no App Store | BDT 120, by hand |
| Everywhere else | automatic from USD 2.99 | converted from USD 2.99 |

- Data safety needed no change for Firebase (2026-12-30): the saved answers already list location, interactions, crash logs, diagnostics and device ids for analytics.
- Data safety (saved, not sent) and `data-safety.csv`: purchase history, collected, optional, app functionality. Use the same for App Privacy.
- Not done:
  - Google key for RevenueCat: the shared key is uploaded and saved (2026-12-29; INFRA.md, "One RevenueCat Play key for the ad apps"). RevenueCat reads the product catalog
    and says "Valid credentials" (rechecked 2027-01-02).
  - App Store side of RevenueCat (2026-12-30): app `appb44c8c8dbc`, in-app purchase key `9AR2X9H4QH` (shared with Radix and Nautanki, "Valid credentials"), product `proddf5b0b39dc`,
    attached to `no_ads` and to the `default` offering. The public iPhone key is in `app.json`, so the offer is on for iPhone.
  - The Play product `aglanumber_remove_ads` (2026-12-30): purchase option `buy` (backwards compatible), all prices below read back exactly. **Active since 2026-12-30** (174 countries).
    Play's bulk price tool adds tax and rounds: use it only for the base price, then edit each country in its own row.
  - Privacy page: branch `privacy/agla-number-remove-ads` of tejasnafde.github.io (purchase, crash reports, usage events). The owner merges it, before the release.
  - Run `scripts/licences.cjs` again (new packages). A real purchase and a restore on a phone, from the internal track:
    tried 2027-01-02 and stopped before the uninstall, because the licence tester's Google account is not on the M30s.
  - Content rating form: the in-app purchases answer is Yes (the owner fills it in).

## Not done

Owner decides:
- "Go" for review, on each store. Nothing has been sent.
- **Play content rating: the owner fills it in by hand.** Section 3 of the IARC terms restricts automated scripts in the rating tool (2026-12-29), so no agent
  or script does it. Simulated gambling question: a numbers game, no stakes. On that day Play already said the ESRB rating was "'teen' or higher".
- Trademark search on IP India: nine searches (`docs/name-check.md`).
- Age rating answers and countries on the App Store (`app-store-answers.md`).

Then:
- iPad check by hand: `docs/ipad-hand-check.md` (there is no iPhone to test on).
- Join game (QR code and typed code) comes in the first update after this release, not in it (owner, 2026-12-30).
- The repository is public (`tejasnafde/agla-number`): run gitleaks before every push; logs and artifacts are public too.
- **Internal release 1 (1.0.0) is out to internal testers only** (Play, 2026-12-30 10:17, "Not reviewed"): commit `2e7b5ae`, version code 1, tester list `Core` (the owner's own
  two addresses). Production, closed and open testing hold no release, and nothing was sent for review. It shows REAL ads: never tap one. The phone check uses the test APK; remove that
  APK before an install from Play, the signatures differ. Its Licences page lacks the newest packages;
  the next build (version code 2) has them. Files over 50 MB: Playwright refuses them over CDP, use `DOM.setFileInputFiles` with the local path.
- **iPhone comes out together with Android** (owner, 2026-12-29). Build with a copy of Nautanki's iPhone workflow; the signing files go only in a `release` environment, `main` only,
  with the owner's approval on each run. All answers are ready in `app-store-answers.md`; App Privacy goes out with the telemetry. Review contact and notes are in the draft.
- Ticket codes across phones: `ticketSum()` in `src/logic.ts` covers 576 tickets, stored sum `2fa90b77`. The test checks it; a long press on the version line in Settings checks it on the phone.
  Same sum in Node and in Apple's JavaScriptCore; not yet run in the app on a phone. Then the check by hand, steps in `app-store-answers.md`.
- `play-publisher@teejayproject` release access to this app only.
- After release: store links in `src/brand.ts` and AdMob, review notification emails.
