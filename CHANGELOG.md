# Changelog

Each release keeps the rules of matches that were started earlier. Details and reasons are in `V12_IMPLEMENTATION_LOG.md`, measurements in `V12_TEST_RESULTS.md`.

## V12.0 · A rival that plans, on the Atlas

**The screen**

- The Atlas is the game's screen: the map fills the play area, one panel with three tabs, one action bar. It works on a desktop, a tablet, a phone upright and sideways, with a finger, a mouse or the keyboard alone. The setup, the settings, saves, help, the market, contracts, deals, "What happened", the search and every question of the game have the same design.
- The old play page stays one switch away (Settings, "The Atlas") until V12.1. Matches that only it can show open there by themselves: team matches, matches under older rules, offshore territories, the extended challenge board, ways to take on a site and secret objectives.
- Every button says what a move takes and what it can bring, before you press it: the stake, the price, the fare, the prize.
- A first match with six short lessons on the map. They tick themselves off when you do them, and the first site is three presses away.
- The settings are a list of 34 rows in plain words. A test proves for each of them that it changes something. Everything else of the old list is still there, behind a link.

**The rival**

- In new matches against the AI it thinks ahead: it weighs the next evenings, what you can take from it and what is left to win, chooses a campaign and keeps to it while it pays. It remembers habits it has seen in this match. Once a day it says what it is after; on Hard and Expert that is sometimes a bluff.
- It sees what you see and nothing else, and it rolls the same odds.
- Easy, Medium, Hard and Expert differ only in how well it chooses. Somebody who always follows the adviser wins about 95, 73, 62 and 52% of Classic matches for money, and 100, 91, 80 and 65% on contested maps.
- "Contested Australia" has new numbers and new strengths of the characters. It is still a trial you choose at the setup; Classic is preselected.
- Its turn is shown on the map in about three seconds instead of eight, and "Skip" shows only the result. The morning card begins with the regions you lost overnight.

**The adviser and the Co-Pilot**

- The adviser looks several evenings ahead where the two sides fight over regions, knows the bank, the shop, sabotage, businesses, scenarios and the Grand Tour, and puts the largest stake on a win that is certain.
- The win chance moves only when something has happened. A planned move that works leaves it where it was, and "since last evening" compares with the number you really saw.
- "Play for me" hands over some days, one region, the money or exactly the steps you see, with limits: the stake, the cash to keep, a budget, the win chance. It stops when a limit is reached or something unexpected happens, says why, and gives the match back at any moment.
- One question before a move that would really hurt, and none before the others. You choose how careful it is, or switch it off.
- In contested matches a hint in the morning when a region is about to be lost and can still be kept. It can be switched off.
- It remembers how you like to play, in this browser only: your usual stake, the cash you keep, what you like to do. You can look at it and have it forgotten.
- "Ask" says in its first sentence what was asked, knows every earlier day of the match, and explains what stands on the screen. A question that needs longer thought says "One moment…", and everything else goes on working meanwhile. Of 40 new questions an independent judge found 28 answered in full; the goal of four in five is not reached yet.

**The end of a match**

- The map stays. You see what decided the match, the day it turned, and what your own choices were worth beside the advice. A match that ends level says what settled it.
- Any morning can be looked at again, and played on from. A match played on is marked and counts nowhere.

**Under the surface**

- The next move is possible about a quarter of a second after "End day" (0.5 to 0.7 seconds in V11.0, both with the rival's turn switched to instant). A Full match needs 35 MB at its end instead of 151, its save 390 KB instead of 702.
- Every move is saved. A browser that is closed or crashes loses at most the current turn; a second copy in the browser's database brings a match back when the first one is gone.
- Every save V11.0 could load still loads, saves of all versions since then too, and their matches finish under their own rules.

## V11.5 · Contested Australia, a trial

- A new way to play against the AI, chosen beside Classic when a match starts. Both sides share one map: a site either side wins is closed to both until the season turns, wins and backing build influence, and a lead of two holds a region that pays every night. Stakes, incomes and prices rise every season, one region a season pays double, and half of all influence fades when the season turns.
- One decision per season for both sides, announced three days ahead. Every answer changes something, and a test proves it for all of them.
- Three days of weather and regional events in sight, for you and for the rival, in every new one-player match.
- Four characters of equal weight in new one-player matches. In the Classic rules the best and the worst are now about 5% apart in cash when both sides follow the adviser, instead of a factor of two.
- "Ask", the plan, the comparison bars, the morning card and the look-back know the new rules.
- The win chance has its own measured numbers for every kind of match and learns how well you play from your moves, not from their luck.
- In contested matches the Co-Pilot plays the adviser's moves; it starts, stops and hands back in one window, also on the Atlas.
- "Play this seed again" keeps the rules of that match; best results are kept apart by rules.
- Find Anything says where something is on the Atlas instead of opening a window that does not fit.
- Matches you have already started, team matches and "Classic V10.0" matches keep their rules and characters.

## V11.4 · Foresight

- One forecast for everything: the win chance, the outlook for the next five days, "Which plan is best?", "What if…?" and every "why". It uses only what the player can see, rolls no dice, and shows the same number on every screen.
- The chance was checked on matches nobody had tuned it on; see `V12_TEST_RESULTS.md` for how often it came true.
- "Which plan is best?" puts three ways to play on side by side, with range and likely finish, and says so when it is too close to call.
- Ask in your own words, typing errors included, on the Atlas, in the search and on the old page. Answers name the numbers of the rulebook and the forecast, offer the move with its button and end with questions that lead on. "Why?", "do that" and "the second one" mean the answer before.
- One adviser: the recommended action of the old play page, the Co-Pilot windows, the Ask drawer and the background analysis now give the Atlas adviser's move and reasons.
- The adviser pays back loans as soon as twice their price is in hand.
- A card that is out of date plays nothing and says so.
- The rules of a match and its save are unchanged since V11.3.

## V11.3 · One rulebook, and the first match on the Atlas

- You, the rival, the Co-Pilot and every preview now read the same rulebook (`src/kernel`): the odds, prices and pay on the screen are the ones that are played. The autopilot does exactly as well as the same choices made by hand (240 of 240 matches identical).
- The rival no longer has better odds or prices than you in new matches. Matches started earlier, and team matches, finish under their own rules.
- "Try the Atlas" on the play page opens the new play screen: the map, one panel with three tabs, one action bar. It works on a desktop, on a phone and with the keyboard alone.
- Every match for one player keeps a journal. "Look back" shows any earlier day on the map, and "Why am I behind?" splits the gap into luck, sites and the rest, to the dollar.
- The same seed and the same moves give the same match, also the second time in one visit.
- Autosave is on from the start, and a waiting match is offered before anything else.
- The adviser follows what your match counts: money, net worth, regions or challenges.
- One move gives one message. The Replay Studio shows the right cash again.

## V11.2 · The same game, lighter and offline

- The game is written in 104 modules under `src/` and delivered as one file; `npm run release` builds it. See `docs/ARCHITECTURE.md`.
- It no longer needs the network: the stylesheet, which came from a web address at every start, is built in.
- The self-tests live beside the game (`tests/selftest`) instead of inside it. The delivered `.tsx` is a fifth smaller.
- `release/australia-game.html` is the whole game in one page that opens with a double-click.
- Nothing in a match changed: 14 recorded matches are identical to V11.1, day by day.

## V11.1 · Every message and button does what it says

- Fifteen repairs: see `V12_IMPLEMENTATION_LOG.md`, "V11.1". Among them: Co-Pilot messages name the action that was carried out, an approved action is never swapped for another, opening a Co-Pilot screen changes nothing, a borrowed teammate turn is used and returned, the region alarm warns only when a region can be lost, help texts match the real rules.
- An extra action no longer eats the cash its own move needs, and a match that ends early books its last night.
- Repairs that change what happens in a match apply to new matches only (rules stamp 1110).
- Mounted tests press the real buttons and compare every message with the player's real state.
- Developer tools and testing data left the ordinary screens.

## V11.0 and earlier

See `V11.0_RELEASE_NOTES.md` and `V10.1_RELEASE_NOTES.md`.
