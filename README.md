# Rushware

Free prize tickets on [Sat Rush](https://satrush.io/)'s live rounds: pick 7 of 21 blocks, hit 3 or more rounds in a row, win RUSH. Live at [rushware.xyz](https://rushware.xyz/). Not affiliated with Sat Rush.

There is no build step and no server. Run it with `python3 -m http.server 8000 --directory public`.

## Files

- `public/index.html`, `public/home.css`, `public/home.js`: the home page and game. It reads Sat Rush's rounds from Solana; byte offsets come from the `@satrush/client` package, so check them if Sat Rush upgrades.
- `public/docs/index.html`, `public/style.css`: the docs
- `public/prize.mjs`: wallet connection and ticket entry
- `public/rules.mjs`, `public/prizes.json`: prize rules and settings
- `prizes/settle.mjs`: works out who won
- `brand/`, `video/`: logo and video sources

Paid rounds are a preview only. Nothing can be staked.

## Prize tickets

Each free ticket is a Solana transaction with a memo, so there is no database. `public/prizes.json` holds the settings.

The pot wallet is `treasury` in that file. Tickets open once it holds about $50 in RUSH, USDC or SOL. To close tickets, set `open` to `false`.

The GitHub job in `.github/workflows/settle.yml` settles tickets about every 10 minutes and saves `results.json` to the `data` branch.

The site only accepts tickets while `results.json` is under 6 hours old and shows the wallet funded, so if the job stops, tickets pause. `settle.mjs` holds no keys and sends nothing. It prints who to pay, and marks a win as paid once it sees the RUSH arrive from the pot wallet.

`pot` is the total ever put up for prizes, not what is left. When you top up by $25, raise it by 25. `day` is the most that can be won per UTC day. If you change prizes, update the text in `index.html` and `docs/index.html` too.

`/check.html` on the site runs a ticket through Solana's simulator without sending it.

## Token rounds

Free-to-enter rounds with prizes set by what is in the token pot. $WARE was launched on Rushpad, whose own wallet receives the creator fees, so the pot has to be funded another way. To open them, set `token` in `public/prizes.json`: `wallet` is where the fees are held (it can be the pot wallet, in which case the free pot's money is kept separate), and `open` is `true`. They open once the pot has $25. Each UTC day a fifth of the pot can be won; the formula is in `public/rules.mjs`.

`brand/animate.py` draws the animated logo and `brand/banners.py` the X banners.
