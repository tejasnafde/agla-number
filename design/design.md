# Tambola caller: design plan (phase 1). Working name: Nabbe (ninety)

One phone runs a family Tambola night in India. Android and iPhone, offline, no accounts.
Fun only: no money, stakes, entry fees or cash prizes in the app or its copy.
Users: a host (often a grandparent), 4 to 20 people in a room, most with paper tickets.

## Idea: the potli
Real family sets keep 90 wooden coins in a drawstring cloth bag (potli). The app is that bag.
- **The call button is the bag**, with a sewn cloth label: "Call next number". It never moves.
- **The draw:** the bag shivers, a coin jumps out of its mouth, spins blank, lands very large and shows the number upright in the
  centre and the number is spoken. The old coin flies up and joins the garland.
- **The garland (toran):** the last five numbers hang as marigolds on a string and sway.
- **Auto-call:** the running stitch round the bag's label sews itself shut as the countdown, with "Next in 5" in words. The bag is then the Pause button.
- **The claim:** numbers are checked one at a time with a rising note. A win drops a marigold garland
  round the winner's name, with petals and a dhol hit. A miss is gentle: "34 and 71 are still in the bag."
- **Board:** the big coin shrinks to a corner and the 90 board opens in its place. The bag stays put.
- **Room view:** turn the phone sideways: only the number, as large as the phone allows, with the buttons at the side.

## Colour: each part of the evening is a cloth
Home haldi yellow, calling rani pink, tickets pista green, claim deep teal, win marigold.
Screens change by a circle of the next cloth spreading from the tap. Numbers are aubergine on ivory.
Called or not is never colour only (filled against outline).

## Rules that shape the screens
- The whole 90 order is shuffled and saved at the start. Each call is saved before it is spoken.
  An interrupted game opens paused, on the same number, with what was won.
- Ticket: 3 x 9, five numbers in each row, one to three in each column, ascending down a column,
  columns 1-9, 10-19 ... 80-90. Six tickets make a sheet that uses 1 to 90 once each.
- A ticket code such as "MANGO 42 B" makes the same ticket on any phone, with no internet.
- Four corners: first and last number of the top and bottom rows.
- Late claims differ by family. The app says which number completed the claim, and the host decides.
- Paper check: a pad laid out like a ticket shows every called number in yellow. The host compares the
  row by eye, with no taps. Tapping the numbers is optional and also tells which one finished it.
- A ticket made after calling began is marked with how many numbers were out by then.

## Ads
Banner in its own reserved strip at the bottom of home, tickets, settings and results. None on the calling,
claim, win or player ticket screens: AdMob advises against banners on game play screens. The prototype has a
switch that shows the alternative, a strip at the top of the calling screen, far from the bag.
One full-screen ad when "Done" is tapped on the results of a finished game. Never during calling.

## Sources
- Fonts: Yatra One and Anek Latin, SIL Open Font License 1.1, from Google Fonts. Not CC0.
- Drawings and sounds: original, made in code in screens.html.
- Ticket layout: Wikipedia, Bingo (British version). At least one number per column is the usual
  printed convention, not stated there. Winning patterns: JioTambola FAQ.

## Check
`node design/check.mjs` tests every sheet the prototype can make, and the claim rules.
