# A Box of Me — Shruti Dinesh's portfolio pieces

Live page: https://shrutitddinesh-netizen.github.io/box-of-me/

This repository holds the interactive pieces built for the portfolio at designedbyshruti.com (a Framer site), and the hosted copy of the hero.

## What's here

| Path | What it is |
| --- | --- |
| `index.html`, `cart/`, `stickers/`, `cursor-star.png` | **The hero, as served by GitHub Pages.** A three.js desk with a box that opens into the "Checkout My Little World" cart. Embedded in the Framer home page hero. |
| `source/` | Editable source of the hero: `src.html` plus the item lists (`items.js.txt`, `collage.js.txt`, `cart.js.txt`). Run `python3 source/build.py` to regenerate `index.html`. |
| `framer/BoxOfMeHero.tsx` | Framer code component that embeds this page in the home page hero. |
| `framer/PlaygroundDeck.tsx` | Framer code component for the playground section: the photo deck between ( ) brackets that flicks through on scroll before the contact footer zoom. |
| `framer/AboutHeadline.tsx` | Framer code component for the About headline ("I'm shruti" pill, handwritten Product Designer lines, Bricolage intro). |
| `framer/custom-code/` | Site-wide custom code added in Framer: the spinning denim-star cursor and Lenis smooth scroll. |
| `previous-hero/` | Screenshot, restore steps and asset list for the notebook hero that the box replaced. |
| `prototypes/playground/` | Standalone prototype of the playground deck idea (sky background version), kept for reference. |

## Updating the hero

1. Edit files in `source/` (and assets in `cart/` or `stickers/`).
2. Run `python3 source/build.py`.
3. Commit and push to `main`. GitHub Pages updates within a few minutes, and the Framer hero picks it up automatically.

## How the hero talks to the Framer site

- When embedded, the page adds an `embed` class: the heading drops below the site nav, the buttons lift, and the floor fades into the page's cream.
- The page says `sdHello` to its parent. If the parent's Lenis code answers `sdLenis`, wheel events over the hero are forwarded (`sdWheel`) so smooth scrolling keeps working across the iframe. Without an answer the page leaves scrolling alone.
- The 3D render loop pauses whenever the hero is off-screen.

The `framer/` files are copies for safekeeping: the live versions are edited inside the Framer project.
