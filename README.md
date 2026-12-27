# Rushware

A win-streak parlay on a board of 21 blocks, designed to sit on top of [Sat Rush](https://satrush.io/). Pick blocks, hit in a row, cash out before any draw.

**This is a demo.** It uses play money, so nothing can be won or lost. Live mode follows Sat Rush's real rounds through its public API (`api.satrush.io`); fast practice uses random draws in the browser. No wallet or Solana program is connected, and it isn't affiliated with Sat Rush.

## Layout

- `public/`: the whole site. `index.html` is the game, `docs.html` is the docs.
- `brand/`: logo files, and `logo.py`, which draws the pixel logo.
- `video/`: source for the explainer video (animation, soundtrack, renderer).

## Run it

There is no build step.

    python3 -m http.server 8000 --directory public

## Deploy

Host `public/` as a static site. On Render: static site, publish directory `public`, build command empty or `true`.

## Change the odds

The numbers live in `public/index.html`: `E` is the share of stakes paid out, `MODES` sets the difficulty levels. The tables in `public/docs.html` are written out by hand, so update them too.
