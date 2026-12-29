# Events worth having

A list for the shared telemetry code (Firebase Analytics, copied from Nautanki when it is ready). Nothing here is built yet.
Never sent: player names, ticket codes, anything typed, a user id, an advertising id. Values are fixed words, true or false, or numbers.

| Event | When | Values |
|---|---|---|
| `game_started` | The bag is opened | `mode` tap or auto, `speed` seconds (auto only), `voice`, `say` both, en or hi, `menus` en or hi, `prizes` how many are on, `tickets` made on this phone: 0, 1-6, 7+ |
| `game_resumed` | A saved game goes on | `called`, `from` start of the app or the home screen |
| `game_finished` | The results open with 20 or more numbers called | `called`, `wins` claimed, `mode` |
| `game_abandoned` | The game ends before 20 numbers, or a new game replaces a saved one | `called`, `how` ended or replaced |
| `auto_call_changed` | The switch or the speed changes, on the start screen or in the menu | `on`, `speed` |
| `voice_chosen` | A caller is picked | `voice` |
| `language_chosen` | Menus or spoken language changes | `what` menus or say, `value` |
| `room_view_opened` | The sideways view opens | `called` |
| `board_opened` | The board opens | `called` |
| `ticket_made` | A ticket is added | `count` on this phone after it |
| `ticket_share_opened` | The phone's share menu opens for a ticket (the phone does not say if it was sent) | none |
| `ticket_code_opened` | A typed code is checked | `ok` true or false, never the code |
| `claim_checked` | The app or the host has decided | `prize`, `ticket` app or paper, `result` right, wrong or late |
| `ad_shown` | The full-screen ad opens | none |
| `remove_ads_tapped` | The offer is pressed | `from` settings or results |
| `remove_ads_result` | The store answers | `result` owned, cancelled, pending or failed |
| `restore_result` | A restore ends | `result` owned, none or failed |
| `feedback_opened` | The mail draft opens | `kind` feedback or problem |
| `error_shown` | An error boundary or "could not save" is on screen | `where` the screen |

- "Numbers called" is the `called` value on the game events. One event per number would be up to 90 a game and say nothing more.
- 20 numbers is the limit the app already uses for a real game (`done()` in `src/store.ts`).
- A game that is left and never opened again sends nothing by itself: count `game_started` without a later `game_finished` or `game_abandoned`.
- `late` is a right claim on an earlier number. Whether the host allowed it is not sent.
- When this goes in, change the privacy page (it says the app has no analytics and no crash reporting) and the data safety answers.
