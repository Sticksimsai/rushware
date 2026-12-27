# Rushware

A win-streak parlay on a board of 21 blocks, designed to sit on top of [Sat Rush](https://satrush.io/). Pick blocks, hit in a row, cash out before any draw.

**This is a demo.** It uses play money, so nothing can be won or lost. Live mode follows Sat Rush's real rounds by reading its accounts on Solana from the browser (public RPC, no server); fast practice uses random draws in the browser. No wallet or Solana program is connected, and it isn't affiliated with Sat Rush.

## Layout

- `public/`: the whole site. `index.html` is the game, `docs.html` is the docs.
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
