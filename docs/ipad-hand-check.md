# Hand check on the iPad (TestFlight build)

Agla Number is an iPhone app. An iPad runs it in iPhone-size mode: a phone-shaped window with a 1x or 2x button.
It needs iPadOS 16.4 or later. There is no iPhone to test on, so this is the only check on Apple hardware.
Have the Galaxy M30s next to it, with a build from the same commit.

**Install:** open TestFlight on the iPad, sign in with an Apple ID that is an internal tester, install Agla Number.
A TestFlight build carries real ads. Never tap an ad; close it with the X.

1. **Opens.** The first run shows, then the home screen with the bag. No error screen.
2. **Layout.** At 1x and again at 2x: home, tonight's game, the calling screen with a coin, the board, a claim, a win, tickets, settings.
   Nothing is cut off or on top of something else. Hindi vowel signs are whole (Settings, menus in Hindi).
3. **Room view.** Menu, "For the whole room". Turn the iPad. The number fills the window and "Turn back" returns upright.
4. **Sound.** The number is called in English and Hindi, by each of the four callers. If the iPad has a silent switch or Silent Mode, turn it on:
   the calls must still be heard. Play music in another app: it gets quieter during a call, then comes back.
5. **Saved game.** Call five numbers, swipe the app away, open it: same number, same board. Leave it for a minute during a game: the screen stays on.
6. **Ticket checksum.** Settings, long press on the version line, on the iPad and on the M30s. Both say `tickets OK 2fa90b77`.
7. **Ticket codes, both ways.** Make a ticket on the M30s and type its code on the iPad: every number is in the same place. Then the other way round.
   Do three codes: one ending in A, one in F, and one with a small letter and no spaces (`mango 51b`).
8. **Claim for a ticket from the other phone.** The iPad runs the game. Make a ticket on the iPad, open its code on the M30s,
   mark the called numbers there, then claim it on the iPad under that player's name. A ticket the M30s made is claimed on the iPad as a paper ticket. A right claim wins, a claim one number early does not.
9. **Sharing.** On the iPad open a ticket, "Share as a picture". The share sheet opens at the button and does not close the app. Send it to the M30s:
   the picture opens there and is readable. Then the same from the M30s to the iPad. Also share the results of a game.
10. **Purchase.** Settings, Remove ads. The price is the App Store's own (INR 99 on an Indian account). TestFlight purchases are free.
    Buy: the banner goes at once and no full-screen ad comes after the next game. Cancel once first: nothing happens and no error shows.
11. **Restore.** Delete the app, install it again, Settings, "Restore purchases". The ads go again.
12. **Mail.** Send feedback and Report a problem open a draft to review@tn07.dev. With no mail account, the address and a Copy button show.
13. **Largest text.** iPad Settings, Display, Text Size, the largest. Open the app again and report anything cut off.

## What an iPad cannot show

- **iPhone screens:** the small iPhone SE, the notch, the Dynamic Island, the home bar over the bottom buttons. Checked only in a browser at 320x568 and 320x480.
- **An incoming phone call** during a game. A FaceTime call on the iPad is the nearest test; the real one stays open.
- **Vibration.** iPads have no vibration motor.
- **The silent switch of an iPhone,** if this iPad has none.
- **A phone on a table for a whole evening:** battery, heat and how loud an iPhone speaker is.
- **The rating prompt.** TestFlight never shows it for real.
