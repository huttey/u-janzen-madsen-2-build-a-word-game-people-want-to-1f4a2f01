[![make.fun bounty](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![make.fun rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/huttey/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![make.fun reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/huttey/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# Chainbreak — Word Chain Blitz

An original word game for the make.fun bounty
[Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).
Built by [huttey](https://make.fun/r/rsq9xkyh) — play it free, no install, no network.

## The twist: the chain

Every word you play must **start with the last letter of the previous word**.
CAT → TIGER → RABBIT → TALE. The first word can start anywhere.

## How a round works

- **7-letter rack**, words of 3+ letters, only rack letters (each once per word).
- **12 seconds per word.** The clock refills on each valid word and shrinks 0.5 s
  per chain link, down to 6 s. Timeout ends the round.
- **Score = letter values × chain multiplier.** Rare letters pay (Q 10, Z 10, J 8,
  X 8); the multiplier climbs ×1.0, ×1.5, ×2.0 … up to ×5.0 as the chain grows.
- **A WILD ★ tile every 3-link chain** — click it, type any letter, it plays as that letter.
- **One BREAK per round (B)** — play any word, chain rule ignored.
- **60 letters per round.** The rack refills from the bag as letters are used.
  The round ends when time runs out or all 60 letters are played.

Every guess answers on screen: a green banner with the points, the chain and the
multiplier, or a red banner naming the exact reason ("must start with E",
"not in word list", "too short", "letter not in rack").

## Play it

Serve `game/` with any static server and open `index.html`:

```sh
node serve.ts
# open http://localhost:8080
```

Keyboard: type letters, Enter submits, Backspace takes a letter back, Esc clears
the word, B arms the BREAK, Space starts or restarts. Mouse: click rack tiles to
spell, click a typed letter to take it back.

## Layout

- `game/index.html` — the page, layout and styles.
- `game/src/config.js` — tuning numbers, bag, letter values, colours.
- `game/src/words.js` — the hand-written word list (~1,700 common words).
- `game/src/rack.js` — the letter bag and the rack.
- `game/src/chain.js` — the chain rules: validation, scoring, clock, wilds, breaks.
- `game/src/scoring.js` — letter values and the chain multiplier.
- `game/src/input.js` — keyboard and pointer input.
- `game/src/render.js` — the HUD, rack, feedback banner, history and panels.
- `game/src/shots.js` — the deterministic screenshot scenes.
- `game/src/main.js` — boot and the game loop.
- `game/src/random.js` — the seeded random generator.
- `main.ts` — hands `game/` and `screenshots/` in and writes `dossier.json`.
- `screenshots/` — 3 screenshots of the real game: start, mid-chain, round over.

## License

MIT — see `LICENSE`.
