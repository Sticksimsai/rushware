# Rushware

A win-streak parlay on a board of 21 blocks, designed to sit on top of [Sat Rush](https://satrush.io/). Pick blocks, hit in a row, cash out before any draw.

**Staked play is play money only.** Free prize tickets can pay real RUSH from a fixed pot once they are opened (see below). Live mode follows Sat Rush's real rounds by reading its accounts on Solana from the browser (public RPC, no server); fast practice uses random draws in the browser. It has no Solana program of its own, and it isn't affiliated with Sat Rush.

## Layout

- `public/`: the whole site. `index.html` is the game, `docs.html` is the docs.
- `prizes/settle.mjs`: works out which prize tickets won. `public/rules.mjs` holds the rules it shares with the site.
- `brand/`: logo files, and `logo.py`, which draws the pixel logo.
- `video/`: source for the explainer video (animation, soundtrack, renderer).

## Run it

There is no build step.

    python3 -m http.server 8000 --directory public

## Deploy

Host `public/` as a static site. On Render: static site, publish directory `public`, build command empty or `true`.

## Live rounds

`public/index.html` derives each Sat Rush round's address, reads the account and takes the winning block once it is revealed. The byte offsets come from the published `@satrush/client` package, so check them if Sat Rush upgrades its program. The RUSH price comes from DexScreener. Public RPC nodes have rate limits; for heavy traffic, put your own endpoint first in the `RPC` list.

## Change the odds

The numbers live in `public/index.html`: `E` is the share of stakes paid out, `MODES` sets the difficulty levels. The tables in `public/docs.html` are written out by hand, so update them too.

## Prize tickets

Each free ticket is a Solana transaction with a memo, so there is no database. `public/prizes.json` holds the settings.

To open:

1. Create a fresh wallet for the pot and put RUSH or USDC in it, plus a little SOL for fees.
2. In `public/prizes.json`, set `treasury` to its address and `open` to `true`.
3. Push to `main`. The GitHub job in `.github/workflows/settle.yml` settles tickets about every 10 minutes and saves `results.json` to the `data` branch.

The site only accepts tickets while `results.json` is under 6 hours old and shows the wallet funded, so if the job stops, tickets pause. `settle.mjs` holds no keys and sends nothing. It prints who to pay, and marks a win as paid once it sees the RUSH arrive from the pot wallet.

`pot` is the total ever put up for prizes, not what is left. When you top up by $25, raise it by 25. `day` is the most that can be won per UTC day. If you change prizes, update the table in `docs.html` too.

`/check.html` on the site runs a ticket through Solana's simulator without sending it.
