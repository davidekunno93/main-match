# Main Match Plan

What is built, what is agreed and what comes next. How to build it is in [FRONTEND_CONVENTIONS.md](./FRONTEND_CONVENTIONS.md).

## Built

- **The whole flow:** join lobby, game selection, setup, play, results, and back to game selection
- **The design system:** colours, textures, type, the 8 masks and the game cards, from the Claude Design project
- **The main player's phone:** choosing games, settings, starting, ending, replaying, and "Change main player"
- **Remove One**, **Same or Different** and **Flags Around the World** (rules below)
- **How to play**, a longer rules story on the TV that the main player starts and controls from their phone. Every game has one
- Games disabled when too many or too few players have joined
- Firebase and single-browser transports, with security rules
- Reconnecting, including on a different phone
- Private state for secret roles

## Next

1. Create the Firebase project (steps in `README.md`) and test with real phones and a real TV.
2. Choose where to host the site. It needs https, which also lets phones stay awake.
3. Build the next game. Strike Out, Number Wall, House Card and Three Doors show as "Coming soon" until then. Each still needs its full rules: rounds, scoring, ties and time limits.

## Decided

- The lobby and game selection are separate screens. The lobby is seen once per session, and latecomers join with a small code on later screens.
- Picking a game opens a setup screen, with a CSS animation of the rules.
- Games with too many **or too few** players are disabled.
- The first player to join is the main player. They pick the game and control setup from their phone, and can hand over.
- At most 8 players, each with their own animal mask.
- Names are at least 2 letters.
- Leaving or closing a room always asks first.

## Remove One

1. Everyone holds the numbers 1 to 8 and secretly shows two. The pairs land face down, then all turn over together after 1 second and stay up for 3.
2. Everyone secretly removes one and plays the other. The lowest number nobody else plays wins, and scores its own value plus one victory token, which is worth 1 more point. The result shows for 8 seconds, or until everyone taps Ready.
3. The played card is used up. The removed one returns to the hand, but can't be shown in the next round.
4. A match is 6, 12 or 18 rounds. A hand lasts 6, so everyone is dealt a new one after that. Points and tokens carry over.

- Most points wins, tokens included. Ties are shared. The TV always shows who is in first place.
- The main player can turn off "Show everyone's cards". The TV then hides which numbers each player has left and which is locked.
- There is no time limit. If only players without a connection are left to choose, they are skipped after 15 seconds and sit out that round.

## Same or Different

1. Nine tiles appear on the TV and every phone. Each has a shape, a color and a background, with three possible values each.
2. Everyone hunts at once for triplets: three tiles where each property is all the same or all different. The first to submit one scores 1 point. Tiles stay in play, so one can be in several triplets.
3. A wrong triplet costs 1 point and a 3 second lockout. One that is already found costs nothing.
4. Calling Complete says no triplets are left. If right, it scores 3 points and ends the round. If wrong, it costs 1 point and a lockout, and nobody can call it again until another triplet is found.
5. A round also ends after 2 minutes. Most triplets wins a victory token, or two for a clean sweep: most triplets and the right Complete. Fewest mistakes, then who got there first, breaks a tie.
6. A match is 3 to 10 rounds, 5 by default. The TV then adds each token to the points, worth 1 each. Ties go to most tokens, then most triplets, and are shared after that.

- A board always has 2 to 6 triplets. Nobody is told how many, or how many are left.
- The reveal lasts 10 seconds and can't be skipped.
- "Color letters" marks shapes R, Y or B, for players who find the colors hard to tell apart.
- The rules file asks for a rematch vote. The main player's "Play again" does that job instead, as in every game.

## Flags Around the World

1. Ten flags play on the TV, one second each, three times in the same order. Phones only say to look up.
2. After a blank 5 seconds, a grid of 25 flags appears on the TV and every phone. Five of them were in the ten.
3. Everyone secretly picks five on their phone and locks in, which is final. The round ends when all are in, or after 60 seconds. Whatever is picked by then counts.
4. Each right flag scores 1 point. A wrong one costs nothing.
5. The best score of the round wins a victory token. Whoever locked in first breaks a tie. If the tied players all ran out of time, each gets one. Nobody does if nobody scored. The only player to find all five makes a clean sweep and wins two.
6. The TV names the five flags and who found each, then the wrong flag that caught the most players.
7. A match is 1 to 6 rounds, 3 by default. The TV then adds each token to the points, worth 1 each. A tie for first is settled by one tiebreaker round between those players, which adds no points.

- The pool is 195 countries, from the `flag-icons` package. A flag from an earlier round can return as a decoy, but never as an answer.
- Up to ten decoys look like flags that were shown. Three pairs that can't be told apart, such as Chad and Romania, never share a round.
- Settings: rounds, how many times the flags play (fewer is harder), and look-alike flags on or off.
- Country names stay hidden until the reveal, from screen readers too.
- The TV waits up to 15 seconds for the flag pictures to load before the first round.
- The rules file asks for a rematch vote. The main player's "Play again" does that job instead, as in every game.

## Assumptions to confirm

- If the main player drops out, the next player takes over after 10 seconds.
- The big screen keeps only "Remove" and "Close room".
- Players keep their mask until they leave the room.
- People who arrive mid-game wait until it ends.
- Names are at most 10 letters, as in the design.
- Victory tokens belong to one match and don't carry over to the next.
- Room codes avoid C, J, L, Q and X, which are hard to tell apart in the display font.

## Not designed yet

Setup, How to play, results and the waiting screens follow the design system, but have no design of their own. Neither does getting back into a seat.

## Later: bots

Practise a game against the computer, at three difficulty levels (names to settle: Apprentice for easy, Mastermind for hard, medium to be named).

- The host runs the bots, so they need no phone and no extra server.
- A bot takes a seat and one of the remaining masks, and counts towards a game's minimum. One person can then start a practice game.
- Each game supplies its own bot, and may leave it out. The shell offers practice only for games that have one.
- A bot is given only what a player in its seat could see, plus its difficulty. It acts after a human-like delay.
- Harder should mean better decisions, not hidden information.
- The leader adds and removes bots, and picks their level, on the setup screen.

This changes how a game with too few players behaves: if it has bots, it becomes "Play with bots" instead of disabled.
