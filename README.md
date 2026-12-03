# Blackjack

A pixel-art blackjack game that plays like a real casino table.

## How to play

1. Click **Code → Download ZIP** at the top of this page (or clone the repository).
2. Unzip it and open `index.html` in your browser.

No install and no internet needed. With a connection it also loads the two pixel fonts.

## Modes

- **Practice**: learn to play well. The basic strategy move is highlighted, a coach tracks the Hi-Lo running count and true count, tells you when to raise your bet or take insurance, and scores your accuracy. Out of chips? Refill. Turn on the **Notebook** to study basic strategy and card counting lesson by lesson: each lesson ends in an exam with a letter grade, and good grades earn Study cosmetics.
- **Challenge**: you against the dealer. Reach the goal before you go broke.

  | Difficulty | Start | Goal | Bets | Bots |
  | --- | --- | --- | --- | --- |
  | Easy | 1000 | 2000 | 5-500 | up to 4 |
  | Medium | 500 | 2000 | 10-500 | up to 2 |
  | Hard | 300 | 2500 | 25-500 | 1 |
  | Expert | 200 | 5000 | 25-500 | none (play two seats) |

- **Endless**: one per difficulty, unlocked by beating that difficulty in Challenge, and set in a space version of its casino. Chase 8 objectives based on the difficulty's goal, then keep going for a high score or **prestige**: start the table again one rank higher, up to Rank III, and each rank changes its scenery. Bets go up to 1,000 here. Lose when you run out of chips.
- **Daily**: a new deal every day, the same shoe for everyone, dealt in a different casino each day. You get 25 hands and 1000 chips; what you finish with is your score. Replay as often as you like, your best of the day counts. Play every day to grow your streak.
- **Tournament Circuit**: seven tournaments in seven strange places, from a night train to the Inferno, each with its own dealer, music and crowd of rival players. Spend a ticket to enter, play a set number of hands, and finish first in chips to win. Winning opens the next stop and earns that tournament's rewards. Run out and a free ticket arrives the next day; every win gives your ticket back plus one more (you can hold 3). Some players only show up once in a long while.

Each difficulty has its own casino and dealer. **Achievements** unlock **cosmetics** (card backs, felts, chip sets and card faces, some animated), and the **Lore** section tells the story of every dealer and room, with new chapters that open up as you play, and keeps a page for every rare player you meet on the Circuit. Progress is saved in your browser.

Casinos are not always quiet: rain runs down the windows, dust drifts in the lamplight, and things happen in the room now and then. Some of them are very rare. Each casino also has its own goal bar and its own betting spots on the felt, and a big win gets its own message, from Big win up to Insane win.

**Stats**: press `T` (or the **Stats** button) at the table to see how this session is going, with a graph of your chips. **Profile → Stats** shows your lifetime numbers and your last session.

## Sound

The game has chiptune sound effects and music. Secret card backs and sets come with their own sounds. Open **Settings** in the main menu to change the volume or turn the set sounds off. Settings also has the dealer's speed, quick bot turns, a switch for the big win messages and one to reduce motion. Press `M` anywhere to mute. Sound starts after your first click, because browsers block it until then.

## Your save

Challenge, Endless and Tournament runs are saved after every hand, so you can leave and pick a run up later: click the same difficulty or tournament and choose **Continue**. Leaving in the middle of a hand loses that hand's bets.

Progress lives in the browser you play in, and it carries over when you download a newer version of the game: older saves are upgraded automatically. To be safe, or to move to another browser or computer, use **Export save** at the bottom of the main menu to download your progress as a file, and **Import save** to load it back.

## Table rules

- 6-deck shoe, reshuffled after 10 hands (or when the shoe runs low)
- Dealer stands on all 17s, including soft 17, and peeks for blackjack
- Blackjack pays 3 to 2, insurance pays 2 to 1
- Bets in multiples of 5, up to 500
- Split up to 4 hands, double on any first two cards, double after split, late surrender
- Split aces receive one card each
- 7 seats. The dealer only deals when at least two bets are on the table, so play a second seat or add a bot.

## Controls

Click a seat to sit or to add a bot, click chips to bet, then press **Deal** (or `Enter`).

Betting shortcuts: `1`-`7` add a chip (5 to 500) to the highlighted seat, `←` `→` switch between your seats, `U` undoes the last change, `C` clears the seat (`Shift+C` clears all your seats), `R` repeats last hand's bets and `Shift+R` doubles them. You can also scroll over one of your seats to add or remove chips, drag a chip from the rack onto any seat, or drag a bet to another of your seats (or off the table to take it back).

On your turn: `H` hit, `S` stand, `D` double, `P` split, `R` surrender. When the dealer shows an ace, each of your seats is asked about insurance in turn: `I` take it, `N` decline. `T` shows this session's stats. `M` mutes or unmutes the sound.

## Made with

Plain HTML, CSS and JavaScript. Every card, chip, dealer and casino is pixel art drawn in code, and every sound is generated in code too. Card and chip moves are animated with [GSAP](https://gsap.com), included in the `vendor` folder under [its own license](https://gsap.com/standard-license). The pixel effects over the room and the table are drawn with [PixiJS](https://pixijs.com) (MIT license), also in `vendor`.

## License

MIT. See [LICENSE](LICENSE).
