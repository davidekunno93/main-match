# Main Match Frontend Conventions

Main Match is a playroom of party games. One **host** screen (TV or laptop) shows the game, and players use their **phones** as controllers. There are no accounts: anyone with the playlink can join.

These conventions are based on RouteWise's, adapted for a real-time, multi-game app. Rules marked **[Lint]** or **[Test]** are enforced automatically.

## 1. Core principles

1. **Adding a game must not mean editing the shell.** A new game is one folder plus one line in the registry. If a game needs a shell change, make it an optional part of the game contract that any game can use.
2. **The host is the authority.** Phones send events; the host decides what happens and shares the result.
3. **Game rules are pure functions.** Rules live in `logic.ts`, with no React, timers or networking.
4. **Reuse before creating.** Look in `components/`, `utils/` and the sample game first. Add a prop or variant before writing a near-duplicate.
5. **Don't build for games that don't exist yet.** Extract shared pieces when a second game needs them.

## 2. The flow

Players join once, in the **lobby**. The **leader**, at first whoever joined first, then moves everyone to **game selection**, which is the hub the group returns to after every game.

```
Lobby  ──everyone's in──▶  Select  ──pick──▶  Setup  ──start──▶  Playing  ──isOver──▶  Results
                            ▲   ▲               │ ▲ ▲               │                   │  │
                            │   └─────back──────┘ │ └── end game ───┘                   │  │
                            │                     └──────────── play again ─────────────┘  │
                            └───────────────────── pick another game ──────────────────────┘
```

| `room.phase` | Host screen                                                                              | Leader's phone                                 | Other phones                    | `room.gameId` |
| ------------ | ---------------------------------------------------------------------------------------- | ---------------------------------------------- | ------------------------------- | ------------- |
| `lobby`      | Title, large QR code and room code, 8 seats that fill up                                 | Name and mask, then "Everyone's in"            | Name and mask, then "You're in" | `null`        |
| `select`     | A row of game cards, how to play the highlighted one, who is choosing, a small room code | One game at a time, with arrows and Play       | Who is choosing                 | `null`        |
| `setup`      | The picked game: rules animation, how to play, settings and players                      | Settings, Start and Back                       | The game and how to play        | Set           |
| `playing`    | The game's host view                                                                     | The game's controller, and End game            | The game's controller           | Set           |
| `results`    | Winner and standings                                                                     | Own result, Play again and Choose another game | Own result                      | Set           |

| Route             | Screen               | Shows                                                      |
| ----------------- | -------------------- | ---------------------------------------------------------- |
| `/`               | Host                 | Opens a room and goes to it. On a phone, asks for the code |
| `/host/:roomCode` | Host                 | Whatever the phase says                                    |
| `/play/:roomCode` | Phone (the playlink) | Whatever the phase says                                    |

- **`room.phase` decides what is on screen, not the URL.** Host and phones then can't disagree, and a refresh returns to the right place.
- **A room belongs to the group, not to a game.** It exists before any game is picked, and players stay in it from game to game. `gameId` is `null` in `lobby` and `select`.
- **The lobby is seen once per session.** Nothing leads back to it, so replaying or changing game never means joining again.
- The lobby needs only one player to move on. Each game's minimum is checked in `select`.
- The lobby, game selection, setup, settings form and results belong to the shell. A game supplies its rules animation and what happens during play.

### Joining

- New players can join in `lobby`, `select` and `setup`. Latecomers use the small room code, which stays on the host screen in `select` and `setup`.
- The room holds 8 players, one per mask. In `setup`, the picked game's `maxPlayers` applies instead, so a latecomer can't overfill it.
- Nobody new joins during `playing` or `results`, though a dropped player can always return to their seat. The player list and settings lock when the match starts.

### Leaving

- **Leaving a room always asks first.** On phones, `useConfirmLeave` covers both "Leave the table" and the back button. On the host, "Close room" asks too.
- `addHomeBehindPlaylink` puts the home screen behind a scanned playlink, so back has somewhere to go and the question can be asked.
- Browsers don't let a page ask reliably when a phone closes the tab. The seat is kept, as for any lost connection.

### Which games can be picked

The player count decides which games can be picked, not the other way round:

| Players in the room                   | The game's card in `select`                                   |
| ------------------------------------- | ------------------------------------------------------------- |
| Any, but the game isn't built         | Disabled, saying "Coming soon"                                |
| More than its `maxPlayers`            | Disabled, saying its limit, e.g. "Up to 6 players"            |
| Fewer connected than its `minPlayers` | Disabled, saying what is missing, e.g. "Needs 2 more players" |
| Within range                          | Can be picked                                                 |

- Update this live as people join and leave, on both the host screen and the leader's phone. Always show the reason, and never hide a disabled game.
- Check the minimum again on Start, since someone may have left during setup.

### The leader

- The first player to join leads. `room.leaderId` holds their seat. **On screen the leader is always called the "Main player"**, with the `MainPlayerTag`.
- The leader can hand over to any connected player from their phone ("Change main player"), in the lobby and in game selection.
- The leader moves the group on from the lobby, picks games, changes settings, starts, ends and replays games, and returns to game selection. During play they are an ordinary player.
- **The host checks that each of these came from the leader.** Hiding the buttons on other phones is not enough.
- If the leader leaves, the longest-seated connected player takes over at once. If they lose connection, wait 10 seconds first, so a brief drop doesn't move control. A former leader doesn't take it back on return.
- The host screen mirrors the leader's choices live, so everyone can follow along.

### Masks

- Each player picks an animal mask when joining. There are 8, so a room and a game hold at most 8 players.
- A mask is unique in the room. Phones show taken masks as unavailable. If two players pick the same one together, the first to reach the host gets it and the other is asked to choose again.
- **The mask is the player's identity everywhere:** their animal, their colour and their name appear together. Each mask has one fixed colour.
- Masks are defined once, as data, in the shell. Games show players with the shared component and never draw masks themselves.
- A player keeps their mask between games and when reconnecting. It is freed when they leave the room.

### The game row

- The host shows 5 cards. The highlight moves first, and the row scrolls by one card only when the highlight would leave the view.
- A side panel with a triangle and a count ("3 more") appears on a side only while cards are hidden there.
- `CATALOG` in the registry sets the order. It includes games that aren't built yet (`games/upcoming/`), which show as "Coming soon".

### Controls on the big screen

The host screen has only two controls, both hidden until pointed at: **Remove** on a player's mask (lobby and setup) and **Close room** (lobby and game selection). Everything else belongs to the leader's phone.

## 3. Folder structure

```
src/
  assets/             Masks, victory tokens and surface textures
  components/         Shared UI: Button, PlayerMask, PlayerSeat, Clock and so on
  constants/          routes.ts (PATHS)
  dialog/             DialogProvider, useDialog and ConfirmDialog
  games/
    types.ts          The game contract and defineGame()
    settings.ts       Setting field types and validation
    registry.ts       The list of games
    registry.test.ts  Contract tests, run against every registered game
    upcoming/         Cards for games that aren't built yet
    <game-id>/        One folder per game
  pages/
    Home/  Host/  Play/
  room/               Room state, join rules, host and phone hooks
    transport/        The only code that knows which backend is used
  router/
  utils/              Pure helpers
  main.css            Tailwind theme and base styles
```

### Boundaries

| Code in                                     | May import                                                           | Must not import                                             |
| ------------------------------------------- | -------------------------------------------------------------------- | ----------------------------------------------------------- |
| `pages/`, `components/`, `room/`, `router/` | `@/games/registry`, `types`, `settings`                              | A specific game **[Lint]**                                  |
| `games/<game-id>/`                          | `../types`, `../settings`, `@/components`, `@/utils`, `@/room/types` | Pages, routing, the rest of `room/`, other games **[Lint]** |
| `components/`                               | `@/utils`, `@/constants`, types                                      | `pages/`                                                    |

Never write `if (game.id === '...')` in the shell. Add a field to the contract instead.

**Where does it go?** Used by one page or game: in that folder. Used by unrelated pages or by several games: `components/` or `utils/`.

## 4. Adding a game

Use `games/remove-one/` as the example of a game with turns, secrets and players who drop out. `games/same-or-different/` is a real-time race, where everyone acts at once. `games/flags-around-the-world/` shows something on the TV that phones must not get: its `HostView` reads it from the full state, and `getPublicState` leaves it out.

```
games/<game-id>/
  index.ts                 defineGame({ ... }), default export
  logic.ts                 Settings, state and action types, createInitialState, reduce
  logic.test.ts            Tests for the rules
  <Name>Host.tsx           Big screen view
  <Name>Controller.tsx     Phone view
  <Name>Rules.tsx          CSS animation of the rules, with its .css file
  <Name>Story.tsx          Optional longer explanation, with story.ts (scenes and text) and story.css
  card.svg                 Picture on the game card
  components/              Only if the views need splitting
```

1. Create the folder in kebab-case. The game's `id` is the folder name.
2. Write `logic.ts` and its tests first.
3. Build the two views, the rules animation and the card picture (240 × 240, in ink, bone, brass and ember only).
4. Describe the game in `index.ts` with `defineGame`, wrapping the views and rules in `lazy()`.
5. Add it to `GAMES` in `registry.ts`, and remove it from `upcoming/` if it was there.
6. Run `npm test`. The contract tests pick the game up automatically **[Test]**.

### Settings

Declare settings as data and the setup screen builds the form. Games never write their own settings UI.

```ts
export const settings = {
    rounds: { type: 'number', label: 'Rounds', default: 3, min: 1, max: 10, step: 1 },
    hardMode: { type: 'toggle', label: 'Hard mode', default: false },
    topic: { type: 'select', label: 'Topic', default: 'film', options: [{ value: 'film', label: 'Film' }] },
} satisfies SettingsSchema;

type MySettings = SettingsValues<typeof settings>; // { rounds: number; hardMode: boolean; topic: string }
```

- Use `satisfies SettingsSchema`, not a type annotation, or the value types are lost.
- A game with nothing to edit uses `settings: {}`, and the section is hidden.
- For a new kind of setting, add a field type in `settings.ts` and a case in `SettingControl.tsx`. Every game can then use it.

### Rules animation

Each game has a short animation that shows how to play on the setup screen.

- Export it from the game as a lazy component. The shell decides where and how big it appears.
- **CSS only:** keyframes on HTML or inline SVG, in a `.css` file beside the component. No animation library, video or JavaScript timers.
- Show the one thing players do and what wins. Loop it, and keep a loop under about 8 seconds.
- Animate `transform` and `opacity` only, so it stays smooth on weak TV browsers.
- With `prefers-reduced-motion`, show a still frame that makes sense alone.
- It supports `howToPlay` and never replaces it. The text carries the rules for anyone who can't see the animation, so mark the animation `aria-hidden`.
- Name keyframes with the game id (`remove-one-deal`), because keyframe names are global.

### Story

A game can also have a `story`: its rules told scene by scene, like a short video. The leader starts it from the setup screen, and the TV returns to setup when it ends.

- The game supplies a list of scenes (`id`, `text`, `seconds`) and one lazy view that draws the scene it is given. The shell does the rest: captions, timing, progress, and Next, Back and Close on the leader's phone.
- Follow one example round from start to finish with the same characters and numbers. Each scene starts where the last one ended.
- One idea per scene, in one or two short sentences. Allow at least a second for every three words **[Test]**.
- **Draw each scene as it ends,** and animate towards that with `backwards` keyframes. Reduced motion then gets a sensible still picture for free.
- The rules for the short animation apply here too: CSS only, `transform` and `opacity` only, keyframes named after the game.
- When a rule changes, update the story with it.

### State and actions

- **State must be plain JSON [Test].** No `Date`, `Map`, `Set`, functions or `undefined`.
- Actions are discriminated unions, named for what happened: `{ type: 'submitAnswer'; text: string }`.
- `reduce` returns a new state, or **the same reference** to ignore an action. Never mutate.
- **Don't trust actions from phones.** Check `senderId`, whose turn it is and the current stage. `senderId === null` means the host sent it.
- Games with several stages keep a `stage` field in their own state (`'writing' | 'voting' | 'reveal'`). Don't add game stages to `room.phase`.
- Key anything per player by `player.id`. It is the seat, so it survives a change of phone. Never store `deviceId` in game state.
- Prefer few, meaningful actions. Each one is a network round trip once a real backend is in.

### Secrets

The full state stays on the host. Each game says what leaves it:

| Function                           | Who receives it          | Example                         |
| ---------------------------------- | ------------------------ | ------------------------------- |
| `getPublicState(state)`            | Every phone              | Current stage, who has answered |
| `getPrivateState(state, playerId)` | Only that player's phone | Their role, their hand          |

- Build the public state by **picking the safe fields**, not by deleting secret ones. A field added later then stays private by default.
- Hiding something in the UI doesn't make it secret. If it is in the public state, a player can find it.
- The host view gets the full state but is a shared screen, so never show a secret there before the reveal. Drawing it from `getPublicState(state)` makes that hard to get wrong.
- **Test it:** assert that the public state doesn't contain the secret.
- On the phone, keep secrets covered until the player presses and holds, and cover them again on release. Tell players to shield their screen.
- If a setting hides something, leave it out of the public state too, as `showHands` does in Remove One. The owner's phone gets it privately.
- Phones get a result before the TV has finished showing it, so delay the verdict and new score on the phone to match.
- Don't leak through side effects either: a different layout, colour or vibration for one role can give it away across the table.

### Time and randomness

- Store deadlines as timestamps (`endsAt`), not countdowns. Use `context.now` in logic, never `Date.now()`.
- Only the **host view** runs timers. It dispatches an action when time is up, and `reduce` applies it.
- If players can end a stage early, name the deadline in that action (`{ type: 'timeUp', endsAt }`) and ignore it when it doesn't match. A late timer then can't end the next stage. In the same way, a race's answers name their round.
- `useSecondsLeft` counts down to a deadline, and `useStepsSince` shows things one after another. Both use this device's clock, so on a phone give them a time the phone set itself.
- Give people time to read a result, and let them skip the wait: move on when the time is up, or as soon as every connected player says they are ready. Never wait for everyone's confirmation alone.
- Phone clocks can be wrong, so show countdowns on the host screen.
- Random choices belong in `createInitialState` or `reduce`, which run once per event on the host. Never in a view.

### Players who drop out

- A seat is held for the whole match, so `players` never changes length. `isConnected` shows who is there.
- **No stage may wait forever on a player who has gone.** Give the stage a deadline, or, if the rules have no time limit, let the host skip disconnected players after a short grace period (`skipAway` in Remove One).
- When checking whether everyone has acted, skip players with `isConnected: false`.
- A returning phone gets the current state and nothing else, so controllers must render correctly from props alone. Expect a half-typed answer to be lost.

### Ready for bots

Practising against the computer comes later. Don't build it into a game yet, but keep these true so it can be added without rewriting games:

- Everything a player can do goes through an action. A bot will send the same actions a phone does.
- `reduce` never assumes a sender has a phone.
- The public state and a player's private state together hold everything needed to play. A bot will see only those, so it can't cheat.

### Views

- Host views are read from across a room: large type, few words, nothing that needs scrolling.
- Controllers are used one-handed without looking: large targets, one main action at a time, and clear feedback that a tap registered.
- Views render from props. Local `useState` is only for things nobody else needs, such as a half-typed answer.
- Show players with `PlayerSeat` on the host and `PlayerMask` elsewhere, always with their name.
- Use `Clock` for countdowns. It turns to ember for the last ten seconds.

## 5. Room and networking

- **`roomReducer` is the only place a room changes.** It runs on the host, through `useHostRoom`.
- Phones use `usePlayerRoom`. It gives them the public room, their own private state and functions that send events.
- Three kinds of event, kept separate: `PlayerEvent` from any phone, `LeaderEvent` from the leader's phone only, and `HostEvent` from the host screen only. The host drops a leader event sent by anyone else.
- `createSnapshot` in `roomViews.ts` splits a room into host, public and private parts. It is the only place that decides who receives what.
- Join rules live in `joinRules.ts`. The phone uses them to show errors and the host uses the same functions to enforce them.
- **Pages and games never touch the backend.** It sits behind `RoomTransport`, chosen in `room/transport/index.ts`:

| Transport           | Used when                              | Reaches             |
| ------------------- | -------------------------------------- | ------------------- |
| `firebaseTransport` | `.env.local` has the Firebase settings | Any device          |
| `localTransport`    | It doesn't                             | Tabs of one browser |

### Identity and reconnecting

There are no accounts. Firebase's anonymous sign-in silently gives each device an id, which the database rules rely on.

| What happens                      | How it recovers                                                              |
| --------------------------------- | ---------------------------------------------------------------------------- |
| Signal drops, or the phone locks  | Firebase reconnects by itself. The phone shows a notice meanwhile            |
| Phone refreshes or closes the tab | The device id is remembered, so the playlink returns them to their seat      |
| New phone or browser              | They open the playlink and tap their mask. Only an empty seat can be claimed |
| Host refreshes                    | The room is saved. Events sent meanwhile are applied when it returns         |

- `Player.id` is the seat and `Player.deviceId` is the phone in it.
- Presence is tracked by the server (`onDisconnect`), so a crashed phone is noticed too.
- In development each tab counts as its own phone. In production, tabs of one browser are the same player.

### Database rules

- `database.rules.json` is the real protection, since the Firebase settings are visible in the browser. Only the host can write a room, and each phone can read only its own private state.
- Deploy with `npx firebase-tools deploy --only database` after every change to the rules.
- State is stored as JSON text, because the database drops nulls and empty arrays.
- Room codes can be reused after 24 hours.

## 6. Components

- Arrow functions with `export default` at the bottom **[Lint]**. No `React.FC` or `forwardRef`.
- `type <Name>Props = { ... }` directly above the component. One or two props can be typed inline.
- Order inside a component: router and room hooks, state, derived values, effects, handlers, early returns, main return.
- Reusable components accept `className` and merge it last with `cn()`.
- Pages orchestrate: they call the hooks and pass data down.
- **Split by responsibility, not line count.** Around 250 lines, check whether a part has its own job. Leave a cohesive component whole.
- **Dialogs:** open them with `useDialog().openDialog(<XDialog />)`, not scattered `isOpen` state. For a yes-or-no question use `ConfirmDialog`, with buttons that name the action ("Leave", "Stay"). Both are in `src/dialog/`.
- **shadcn/ui:** not installed. Add single components when a complex, accessible primitive is needed (dialog, menu, popover). Don't add another UI library.

## 7. State

| State                                | Where                                              |
| ------------------------------------ | -------------------------------------------------- |
| Players, phase, settings, game state | The room, through `useHostRoom` or `usePlayerRoom` |
| Temporary UI state                   | `useState`                                         |
| Shared within one game view          | Props, or a context inside that game's folder      |

- Don't add a global store, and don't copy room data into `useState`. Derive it.
- Don't add `memo`, `useMemo` or `useCallback` by reflex. Use them when something measurably needs it or an effect depends on it.

## 8. TypeScript and naming

- New files are `.ts` or `.tsx`. Use `type`, not `interface`, and `import type` for types **[Lint]**.
- Avoid `any` and casts. The one deliberate cast is in `defineGame`, which hides each game's types from the registry.

| Thing                       | Convention                 | Example                |
| --------------------------- | -------------------------- | ---------------------- |
| Component and its file      | PascalCase                 | `PlayerSeat.tsx`       |
| Route component             | `...Page`                  | `HostPage`             |
| Game folder and id          | kebab-case                 | `remove-one`           |
| Game views                  | `...Host`, `...Controller` | `RemoveOneHost`        |
| Hook                        | `useX`                     | `useHostRoom`          |
| Other files                 | camelCase                  | `joinRules.ts`         |
| Handlers and callback props | `handleX`, `onX`           | `handlePick`, `onPick` |
| Booleans                    | `isX`, `hasX`, `canX`      | `isJoining`            |
| File-level constants        | SCREAMING_CASE             | `MAX_NAME_LENGTH`      |

Vocabulary: **host** is the big screen, **player** is a person, **controller** is a game's phone view, **room** is one session across many games, **lobby** is where players first join, **game selection** is the hub between games, **setup** is the screen for one picked game, **playlink** is the URL phones open, **leader** is the player in control ("Main player" on screen), **mask** is a player's animal.

## 9. Design system

The source is the Claude Design project "Main Match Party Game Design System". Colours and textures live in `src/main.css`. Use those tokens, never raw hex or Tailwind's default colours, which are switched off.

**The idea:** the room is stone, the table is felt, and everyone wears a mask. Colour belongs to the players, so the brightest thing on any screen is a person.

### Surfaces

Each sets a texture and its text colour.

| Class           | Use for                                    | Text |
| --------------- | ------------------------------------------ | ---- |
| `surface-day`   | Rules, open play, scores. Host screen only | Ink  |
| `surface-night` | **Every phone**, secrets, elimination      | Bone |
| `surface-felt`  | The table and seats                        | Bone |

### Colours

| Token                           | Use for                                                                    |
| ------------------------------- | -------------------------------------------------------------------------- |
| `ink`                           | Text and engraving on day stone and cards                                  |
| `bone`                          | Card faces. Text on night and felt                                         |
| `brass`                         | Winners, chips, your selection, the main player. Never text on day stone   |
| `host`                          | Only when the game itself is speaking to players. Night only               |
| `ember`, `ember-lit`            | Last ten seconds, losses, out, can't be undone. The lit shade is for night |
| `felt-lit`, `-press`, `-lip`    | The main button: at rest, pressed, and the lip under it                    |
| `felt-deep`, `-hollow`, `-text` | On felt: shadows, empty seats, quiet text                                  |
| `slab`, `slab-text`             | On night: unselected choices and disabled buttons                          |
| `card`, `card-worn`, `shade`    | Cards at rest, cards that can't be picked, shadows on night                |

Mask colours are in the artwork, not the theme. Don't use them for anything else. A game that needs its own colour should first try to do without. If telling colours apart is the game, as in Same or Different, define them in that game's CSS and offer a setting that doesn't rely on colour.

### Type

| Font                                   | Use for                                                               | Smallest              |
| -------------------------------------- | --------------------------------------------------------------------- | --------------------- |
| `font-display`, Grenze Gotisch 700–800 | Titles, numbers, verdicts, room codes. All caps only for room codes   | 32px                  |
| `font-sans`, Barlow Semi Condensed     | Instructions, buttons, names. Sentence case, one instruction per line | Host 28px, phone 18px |

| Host, at 1920 × 1080 |              | Phone, at 390 wide |              |
| -------------------- | ------------ | ------------------ | ------------ |
| Verdict              | Display 200  | Number             | Display 96   |
| Title                | Display 96   | Title              | Display 48   |
| Instruction          | Sans 700, 52 | Button             | Sans 700, 22 |

### Shape and motion

- **Stone is cut square. Only things a hand would pick up, cards and chips, have rounded corners.**
- Depth is a hard lip straight down (`0 8px 0`), never a blurred shadow or a gradient.
- Movement is short and physical: a mask lands in 180ms, a card turns in 420ms, cards reveal 120ms apart.
- In the lobby, seated masks fidget, each in character (`pages/Host/lobby.css`). A disconnected player's mask fades and holds still. A new mask needs its own fidget.
- A selected card or choice gets a brass ring. A brass burst is for one winner, never a tie.

### Shared pieces

`Button`, `PlayerMask`, `PlayerSeat`, `MainPlayerTag`, `Clock`, `PlayingCard`, `VictoryToken`, `TokenCount`, `NextRoundTimer`, `ScoreStrip`, `TokenTally`, `TallySummary`, `Keyhole` and `Triangle` are in `components/`. The design also has number tiles and chips. Build each when the first game needs it.

- **Victory tokens:** `VictoryToken` turns over to show the winner's mask, for 80px and up. `TokenCount` is the small row for scores. A game that awards them returns them from `getTokens`, and the results screens show them. If they are worth points, `getScores` must include those. They are not chips, which can be bet away.
- **Scores:** `ScoreStrip` is the row of players along the bottom of the TV. When tokens are added up at the end, `TokenTally` shows it on the TV and `TallySummary` on phones. `getTallyMs` in `utils/tokenTally.ts` says how long that stage lasts. `utils/points.ts` writes points with a real minus sign.
- **Ties:** players level on points share the place, unless the game returns `getTiebreaks`. The results screen then says what decided it.
- **Cards:** `PlayingCard` turns over by itself when `isFaceDown` changes. Pass `null` as its value while the number is secret.
- **Buttons:** one primary per screen, at the thumb. `secondary` for the alternative, `danger` for what can't be undone. A disabled button says what is missing ("Pick a mask").
- **Phones:** one decision at a time, with the player's own mask at the top left. The shell adds that header, so controllers don't.

### Sizing

- **Host pages are drawn at 1920 × 1080 and scale as one piece**, because `main.css` ties the root font size to the screen. Size everything in `rem` (1rem = 16px in the design), never `px`, `vw` or breakpoints. Bands fill the width and centre a `108rem` column.
- Phone pages are drawn at 390px wide and must still work at 360px. The page scrolls if it has to.

### Code

- Tailwind v4 utilities. The theme is in `main.css`; there is no `tailwind.config`. Keyframes go in a `.css` file beside the component that uses them.
- Use `cn()` for conditional classes, and `cva` for a component's variants.
- **Never build class names from strings** (`bg-${name}`): Tailwind can't find them.
- Inline `style` is only for computed values.
- Prettier sorts classes and formats code. Run `npm run format`.

## 10. Accessibility

- Touch targets are at least 44px. Icon-only buttons need an `aria-label`.
- Don't rely on colour alone: each mask has its own silhouette, and always appears with the player's name.
- Use real `button`, `a`, `label` and `input` elements, and keep focus rings visible.
- Respect `prefers-reduced-motion` for anything beyond small transitions.

## 11. Loading, errors and empty states

| Situation                            | Pattern                                          |
| ------------------------------------ | ------------------------------------------------ |
| Room still loading (`undefined`)     | Render nothing; it is brief                      |
| Room missing or closed (`null`)      | `Message` with a way back home                   |
| Room full or already started         | `Message` with the reason from `joinRules.ts`    |
| Invalid form input                   | The disabled button says what to fix             |
| Crash or unknown URL                 | `ErrorPage`, through the router's `errorElement` |
| Phone runs an older copy than the TV | `OutdatedNotice`, with a Refresh button          |

Write messages that say what happened and what to do next.

## 12. Imports and tooling

- `@/` points to `src/`. Use it across folders, and relative imports within a feature or game.
- No barrel files. Import from the file itself.
- Import order: packages, `@/` imports, relative imports.
- The package manager is **npm**.
- Before adding a dependency, check that an installed one doesn't already do the job. A dependency for one game must only be imported inside that game, so lazy loading keeps it out of the main bundle.

| Command             | Does                           |
| ------------------- | ------------------------------ |
| `npm run dev`       | Dev server                     |
| `npm test`          | Unit and contract tests        |
| `npm run lint`      | ESLint, no warnings allowed    |
| `npm run typecheck` | TypeScript                     |
| `npm run build`     | Typecheck and production build |
| `npm run format`    | Prettier                       |

## 13. Testing

- Every game tests its `logic.ts`: the normal path, illegal actions, wrong sender and how the game ends.
- Leader rules need tests: actions from other players are ignored, and control passes on correctly.
- Player limits are shell rules: test joining, picking and starting at one below, at and one above each limit.
- Changes to `roomReducer` or `joinRules` need a test. They affect every game.
- Test with real tabs before calling a game done: one host and at least the minimum number of players. Mid-game, refresh both sides, then close a phone tab and get back in.

## 14. Avoid

- Special cases for one game in the shell.
- Asking players to join again for each game.
- Game rules inside components, or `Date.now()` inside `logic.ts`.
- Mutating state, or returning a new object when nothing changed.
- Timers on phones that decide outcomes.
- Secrets in `getPublicState`, or in the host view before the reveal.
- Stages that only end once every player has acted.
- Importing one game from another.
- Hardcoded URLs. Use `generatePath(PATHS.X, { roomCode })`.
