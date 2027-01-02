# App Store answers: Agla Number 1.0.0

Written 2026-12-29. Nothing below is published or sent, except where it says "in the draft".
Sources: the code at this commit, and [Google's data disclosure page](https://developers.google.com/admob/ios/privacy/data-disclosure) (updated 2026-12-22, ads SDK 13.12.0; we ship 13.13.0).

## App Privacy

Publish it only when analytics and crash reports are in the build, together with the privacy page and Play data safety.

**Tracking: No.** The app never shows Apple's tracking prompt, so the advertising identifier is not available, and every ad request asks for
non-personalised ads. Do not create an "IDFA message" in AdMob: that would add the prompt.
Check this again on the built app: open the archive's privacy report. If an SDK marks a data type as tracking, stop and ask the owner.

| Data type | Who | Purposes | Linked to the user |
|---|---|---|---|
| Coarse Location (from the IP address) | Google ads | Third-Party Advertising, Analytics | Yes |
| Device ID | Google ads | Third-Party Advertising, Analytics | Yes |
| Product Interaction | Google ads | Third-Party Advertising, Analytics | Yes |
| Advertising Data | Google ads | Third-Party Advertising, Analytics | Yes |
| Performance Data | Google ads | Third-Party Advertising, Analytics | Yes |
| Crash Data | Google ads | Third-Party Advertising, Analytics | No |
| Purchase History | RevenueCat, random id, no account | App Functionality | No |

From our own analytics and crash reports (Firebase, `src/events.ts`, `firebase.json`): Product Interaction and Device ID (an app instance id, no advertising id), purpose Analytics;
Coarse Location (country, from the IP address), purpose Analytics; Crash Data and Other Diagnostic Data, purpose App Functionality. Not linked to a name or account.
The table's "Linked" answers stay as they are, since the ads rows already say Yes.
Not collected: names, player names, ticket codes, contacts, photos, audio, precise location. Player names stay on the phone. A shared picture goes only where the user sends it.

## Age rating (proposal, the owner decides)

Every question "None" or "No", except:

| Question | Proposed | Why |
|---|---|---|
| Advertising | Yes | Banner and one full-screen ad |
| Simulated gambling | **Owner decides** | Tambola is a numbers game of chance. The app has no stakes, no coins, no prizes and no betting. Apple's definition is "betting or wagering without real money", so "None" fits the app ("Infrequent" gives 13+, and 18+ in Australia); a reviewer may see bingo as simulated gambling. A yes raises the age rating. Give the same answer as on the Play form |
| Gambling, contests, loot boxes | No | No money, no prize from us, nothing random to buy |
| User-generated content, messaging, social media | No | Names stay on the phone; pictures leave through the system share sheet |
| Unrestricted web access | No | Links open the browser |

Made for Kids: No.

## Other answers

- **Content rights:** no third-party content. The drawings are ours, the voices are generated (licence in `voice/README.md`), and the fonts are under the SIL Open Font License.
- **Encryption:** only the system's HTTPS, already answered in `app.json` (`usesNonExemptEncryption: false`).
- **Countries (proposal, checked 2027-01-02):** 173 of 175: all except China mainland and Vietnam, where Apple says games need a local licence. South Korea needs a rating number only for a KR-19 rating,
  the Casino category or frequent simulated gambling, so not with our answers. Set the same countries on the app and on the purchase: neither is set yet.
- **Price:** free. Remove ads: prices in `release-state.md`, saved in the draft.
- **Release:** manual, so the owner picks the moment and both stores can open together.
- **Review contact and notes:** in the draft. The contact is in INFRA.md; do not copy the phone number here, this repository is public.

## app.json, iPhone part

- English and Hindi are declared (`CFBundleLocalizations`).
- 50 ad network ids from [Google's list](https://developers.google.com/admob/ios/3p-skadnetworks), read 2026-12-29. They count installs from ads without the advertising identifier.
- No permission texts: the app asks for no camera, microphone, photos, location or tracking.
- iPhone only (`supportsTablet: false`). It still runs on an iPad in a small window, and Apple may review it there. Layout checked at 320x568 and 320x480 in the browser build.
- The public RevenueCat key for iPhone is in `extra.revenuecat.ios`, so the Remove ads row shows when the store gives a price.

## Still open for iPhone

1. Countries for the purchase, and adding it to version 1.0.0 when the version goes to review. Its review screenshot is up (2027-01-02, `iap-review.png`).
2. The check on the iPad: `docs/ipad-hand-check.md`.
