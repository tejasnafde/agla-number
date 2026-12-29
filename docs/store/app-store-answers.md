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

To add with the shared telemetry (check against its real code first): Product Interaction and Crash Data, purpose Analytics (and App Functionality for crashes).
Not collected: names, player names, ticket codes, contacts, photos, audio, precise location. Player names stay on the phone. A shared picture goes only where the user sends it.

## Age rating (proposal, the owner decides)

Every question "None" or "No", except:

| Question | Proposed | Why |
|---|---|---|
| Advertising | Yes | Banner and one full-screen ad |
| Simulated gambling | **Owner decides** | Tambola is a numbers game of chance. The app has no stakes, no coins, no prizes and no betting. "None" fits the app; a reviewer may see bingo as simulated gambling. A yes raises the age rating. Give the same answer as on the Play form |
| Gambling, contests, loot boxes | No | No money, no prize from us, nothing random to buy |
| User-generated content, messaging, social media | No | Names stay on the phone; pictures leave through the system share sheet |
| Unrestricted web access | No | Links open the browser |

Made for Kids: No.

## Other answers

- **Content rights:** no third-party content. The drawings are ours, the voices are generated (licence in `voice/README.md`), and the fonts are under the SIL Open Font License.
- **Encryption:** only the system's HTTPS, already answered in `app.json` (`usesNonExemptEncryption: false`).
- **Countries (proposal):** all except China mainland (a game needs a licence number there). Check App Store Connect for extra questions on South Korea and Vietnam.
- **Price:** free. Remove ads: prices in `release-state.md`, saved in the draft.
- **Release:** manual, so the owner picks the moment and both stores can open together.
- **Review contact and notes:** in the draft. The contact is in INFRA.md; do not copy the phone number here, this repository is public.

## app.json, iPhone part

- English and Hindi are declared (`CFBundleLocalizations`).
- 50 ad network ids from [Google's list](https://developers.google.com/admob/ios/3p-skadnetworks), read 2026-12-29. They count installs from ads without the advertising identifier.
- No permission texts: the app asks for no camera, microphone, photos, location or tracking.
- iPhone only (`supportsTablet: false`). It still runs on an iPad in a small window, and Apple may review it there. Layout checked at 320x568 and 320x480 in the browser build.
- `extra.revenuecat.ios` is empty until RevenueCat has the Apple purchase key. **Until then the iPhone app has no Remove ads row, and the listing text says it has: do not send the iPhone version for review in that state.**

## Still open for iPhone

1. Apple purchase key for RevenueCat: with the owner.
2. A screenshot of the Remove ads row, for the purchase's own review.
3. First TestFlight build on a real iPhone: sound with the silent switch on, a phone call during a game, Hindi text, sharing, ad consent, purchase and restore.
4. Ticket codes with the M30s: long press on the version line in Settings on both phones, both must say `tickets OK 2fa90b77`. Then type a code from each phone on the other,
   check a claim for a ticket made on the other phone, and open a shared picture on both.
