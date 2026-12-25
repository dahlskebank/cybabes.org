# Brief: the mobile version

Written 25 Dec 2026, after v0.5.7 went live. **Not a design yet.** It collects what is decided, what the code already
does, and what Daniel has to decide. Desktop is done and approved; when mobile is done, the site becomes 1.0.0.

## Decided

- Text comes one short piece at a time, with a line pointing at the hologram (from the first brief).
- Desktop must not change. `npm run baseline` guards it.
- Phones can't get past the "too small" screen today, on purpose: Daniel doesn't want the desktop layout seen on a phone.
- Tested on a Google Pixel 7a with Chrome. Never Apple.
- Same rules as desktop: no image, video or sound files, no libraries, all words in `src/_data/cybabes/`, reduced motion respected.
- Daniel writes the copy and places line breaks himself (`<br>`). `autoLineBreaks` in site.json stays off.

## Ready for it

| What | Where |
|---|---|
| All text is data. `body` in babes, upgrades and editors is a list of short pieces | `src/_data/cybabes/*.json` |
| The babes' spec lines have a point on the body (x, y, z), and so have Joi's clauses | `specs[].point`, `clauses[].point` |
| Where a point on the body is on the canvas right now | `HoloAd.spot(view, point)` |
| A hologram in any box: `HoloAd.big(canvas, name, when, extra)`. The "too small" screen does this with Vanta | `too-small.js` |
| Make one hologram only when it is needed (a babe takes about 3 s on a PC, longer on a phone) | `HoloAd.need(name)`, see `legal.js` |
| Swipes are already read, sideways and up/down | `deck.js`, touch |
| The city turns and nods with every swipe | `CITY.turn(dir)`, `CITY.nod(dir)` |

## Watch out

- **The points exist only for the babes and Joi.** Don't invent points for the reviews; ask Daniel, or let the line go without one.
- **Things that need a mouse today:** pointing at a knee, ad hover, the reticle, the holograms that follow the mouse, spec lines that
  wait while you point. Things that need a keyboard: 3, 4, M, F, Esc.
- **Joi can't be reached from a phone.** The legal popup sits on the 1280x800 stage, which phones never see. It has to be reachable on mobile,
  because Google Fonts gets the reader's address there too.
- **Sound, ads, VisionPlus and the boot are switched off on small screens** (`window.SMALL`), and only Vanta is sculpted.
- **Copy from the WebGL canvas once per frame** (`flush()` in holo-render.js). Quality drops by itself under 38 fps.
- The Pixel ran the "too small" screen at 85 to 90 fps with v15. That is one hologram and the city, and nothing else. Measure early, on the phone.
- No names with `ad`, `banner` or `sponsor` in classes or ids: ad blockers hide them. It's `hype` here.
- `npm run check:live` has a test that says a phone gets the "too small" screen. It has to change with mobile.
- After a change to `eleventy.config.js`, Daniel must restart `npm run watch`. Tell him.
- To show Daniel something on his phone before it is live: he can't open the local address there. Work that out first.

## For Daniel to decide

1. What is a card on a phone: the hologram behind the text, above it, or something else?
2. How do you move through the pieces of text: tap, swipe up, or by themselves?
3. Where do the ads go, and how many? Eleven around the edge won't fit. They should still be annoying.
4. Which of the jokes come along: the tab, popups, VisionPlus, Stem, the ticker, the status bar per babe, Quick-Dial?
5. How do you find 403 and 404 without keys?
6. Phone on its side, and tablets: mobile version, desktop version, or "turn your device"?
7. Does the "too small" screen survive anywhere?

## How to work

Daniel wants to see things, not read long plans, and he finds too much testing tiring. Start with a few quick sketches of one card (Vanta)
at phone size, let him pick, then try that one card on his real phone before building the rest.
