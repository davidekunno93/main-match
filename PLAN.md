# Main Match Plan

What is built, what is agreed and what comes next. How to build it is in [FRONTEND_CONVENTIONS.md](./FRONTEND_CONVENTIONS.md).

## Built

- **The whole flow:** join lobby, game selection, setup, play, results, and back to game selection
- **The design system:** colours, textures, type, the 8 masks and the game cards, from the Claude Design project
- **The main player's phone:** choosing games, settings, starting, ending, replaying, and "Change main player"
- **Tap Race**, a sample game with a CSS rules animation
- Games disabled when too many or too few players have joined
- Firebase and single-browser transports, with security rules
- Reconnecting, including on a different phone
- Private state for secret roles

## Next

1. Create the Firebase project (steps in `README.md`) and test with real phones and a real TV.
2. Choose where to host the site. It needs https, which also lets phones stay awake.
3. Build the first real game. Strike Out, Number Wall, Two Faced, House Card and Three Doors show as "Coming soon" until then. Each still needs its full rules: rounds, scoring, ties and time limits.
4. Delete `tap-race` once a real game replaces it as the sample.

## Decided

- The lobby and game selection are separate screens. The lobby is seen once per session, and latecomers join with a small code on later screens.
- Picking a game opens a setup screen, with a CSS animation of the rules.
- Games with too many **or too few** players are disabled.
- The first player to join is the main player. They pick the game and control setup from their phone, and can hand over.
- At most 8 players, each with their own animal mask.
- Names are at least 2 letters.
- Leaving or closing a room always asks first.

## Assumptions to confirm

- If the main player drops out, the next player takes over after 10 seconds.
- The big screen keeps only "Remove" and "Close room".
- Players keep their mask until they leave the room.
- People who arrive mid-game wait until it ends.
- Names are at most 10 letters, as in the design.
- Room codes avoid C, J, L, Q and X, which are hard to tell apart in the display font.

## Not designed yet

Setup, results and the waiting screens follow the design system, but have no design of their own. Neither do playing Tap Race and getting back into a seat.

## Later: bots

Practise a game against the computer, at three difficulty levels (names to settle: Apprentice for easy, Mastermind for hard, medium to be named).

- The host runs the bots, so they need no phone and no extra server.
- A bot takes a seat and one of the remaining masks, and counts towards a game's minimum. One person can then start a practice game.
- Each game supplies its own bot, and may leave it out. The shell offers practice only for games that have one.
- A bot is given only what a player in its seat could see, plus its difficulty. It acts after a human-like delay.
- Harder should mean better decisions, not hidden information.
- The leader adds and removes bots, and picks their level, on the setup screen.

This changes how a game with too few players behaves: if it has bots, it becomes "Play with bots" instead of disabled.
