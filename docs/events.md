# Events worth having

Sent through Firebase Analytics by the shared code copied from Nautanki. The list that counts is `src/events.ts`; this page says why each event exists.
In the EEA, UK and Switzerland nothing is sent before the consent form is answered.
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
| `app_open`, `screen_view` | The app opens; a screen opens | `screen` |
| `ad_shown`, `ad_closed`, `ad_failed` | The full-screen ad | `placement`; `at` load or show for a failure |
| `noads_started` | The offer is pressed | `from` settings or results |
| `noads_bought`, `noads_pending`, `noads_cancelled`, `noads_failed` | The store answers | `step`, `reason` for a failure |
| `noads_restored` | A restore finds the purchase | none |
| `feedback_opened`, `problem_report_opened` | The mail draft opens | none |
| `review_prompt_asked` | The app asks the store for its rating prompt | none |
| `error_shown` | An error boundary is on screen | `screen` |

- "Numbers called" is the `called` value on the game events. One event per number would be up to 90 a game and say nothing more.
- 20 numbers is the limit the app already uses for a real game (`REAL_GAME` in `src/store.ts`).
- A game that is left and never opened again sends nothing by itself: count `game_started` without a later `game_finished` or `game_abandoned`.
- `late` is a right claim on an earlier number. Whether the host allowed it is not sent.
