# Brief: cybabes.org, from prototype to site

For Claude Code. Written 24 Dec 2026, against prototype **v15** and dfault-boilerplate **v1.2.1**.
Goes in the project as `docs/briefs/cybabes.md`.

**Before you write any code:** explore. Read this brief, the project's `CLAUDE.md` and `README.md`, `eleventy.config.js`, and the whole prototype. Open the prototype in Chrome and use it for five minutes: swipe, close an ad, open the tab, press 3, 4, M and F. Then write a short plan and show it to Daniel.

## Changed since this was written

- **24 Dec 2026, no legal page.** It is a popup in the style of Quick-Dial, in the same angular frame, hosted by a new hologram:
  Joi Yutani. She opens from the word "legal" on the editors' card and at `/#legal`. She replaces Trish, by name too.
- **24 Dec 2026, no class or id with "ad" in it.** Ad blockers hid the whole magazine. The ads are called `hype` in the code.
- **24 Dec 2026, one copy per frame.** v15 copied every hologram on its own, which cost Firefox two thirds of its speed.
- **24 Dec 2026, the city turns with you.** Swipe sideways and it pans, near houses more than far ones; a new card gives a nod.
- **24 Dec 2026, the magazine boots into your view** (boot.js, three seconds, not with reduced motion). It is not a loading page: the text
  can be read from the first second.
- **24 Dec 2026, the crossbar of the logo hologram** sits at y = -0.55.
- **24 Dec 2026, small things.** No "I'll squint" on phones. Dolly's network name looks like the rest of the bar. The 403 title never shrinks.
  Serif Enterprises is set in Bodoni Moda from Google Fonts. What an ad's button says after a click is `buttonReply` in ads.json.
- The repo is public. The local domain is `cybabes.org`.

## What this is

A satirical magazine from 2077, "CYBABES, Chrome Culture Quarterly": a one-page site framed by fake ads, packed with film and game references. Everything you see and hear is made by code. There are no images, videos or sound files.

## The one rule that matters

**Move the prototype. Do not rewrite it.**

The look took 15 rounds and is approved. The holograms, the city, the sound and the timing are tuned by hand. If you "improve" them, they will come out different, and that is a bug.

- Splitting files, moving text to data and removing dead code: yes.
- New libraries, new effects, renamed concepts, "cleaner" shader maths: no.
- If something looks odd, assume it is deliberate and ask. See *Looks like a mistake, but is not*.

## Files you get

| File | Put it in | What it is |
|---|---|---|
| `cybabes-v15.html` | `docs/design/cybabes-v15.html`, unchanged | The approved original. The source of truth for look, behaviour and text |
| `cybabes-spec.md` | `docs/briefs/cybabes.md` | This brief |
| `REFERENCES.md` | `docs/references.md` | Which film or game each joke comes from. Daniel uses it when he edits text |

If this brief and the prototype disagree, the prototype wins. Tell Daniel about it.
Older files called `ADS.md` and `MEDIA.md` are out of date. Ignore them.

## Decided by Daniel

| Topic | Decision |
|---|---|
| Base | Clone the boilerplate and detach it, as its README describes |
| Bootstrap | Not used on this site. Neither are Bootswatch, Bootstrap Icons or PhotoSwipe |
| Boilerplate interface | Navbar, offcanvas, footer, breadcrumb, theme switching, flat mode, high contrast, cookie toast and demo pages are removed |
| Layout | Its own layout, for example `src/_includes/magazine.njk` |
| Target | Desktop. Mobile is a later round. Until then, small touch screens get the "too small" screen |
| Search engines | `noindexSite: true` until Daniel has polished the text. He says when to switch it off |
| Keys 3 and 4 | Stay on the live site |
| Hover text | No `title` attributes that show browser tooltips, anywhere |
| Numbered section labels | None ("01 About" and similar) |
| Text | Daniel polishes all copy himself after you are done. Do not rewrite copy |

Keep from the boilerplate: build scripts, checks, `head-meta.njk`, `.htaccess`, robots, sitemap, llms, humans, security.txt, web manifest, deploy scripts and the comment style.

---

## How v15 is built

One HTML file, about 340 KB: one `<style>` block and seven scripts, in this order.

| Script | Size | Job | Talks to the rest through |
|---|---|---|---|
| Screen check | tiny | Decides if the screen is too small. Runs first in `<body>`, before anything is drawn | `TINY()`, `SMALL`, `SQUINT` |
| `#holo-gen` | 150 KB | Sculpts the point clouds. Not run on the page: its text is started as a Web Worker | `postMessage({n, d})` |
| HOLO renderer | 18 KB | One WebGL2 context draws every hologram, then copies it to normal 2D canvases | `HOLO` |
| CITY | 7 KB | The rainy, out-of-focus city behind the page. Its own WebGL2 context | `CITY` |
| SND | 9 KB | Every sound, made with Web Audio | `SND` |
| HOLO on the page | 18 KB | Which hologram goes where, mouse, ripples, depth, reticle, spec lines, main loop, automatic quality | `HoloAd`, `WAKE()` |
| Main | 50 KB | Scaling, tab, ads, ticker, popups, status bar, navigation, Quick-Dial, 403/404, Stem, knees | `BILL`, `TELL()`, `CLOCK()`, `METER()`, `PCT()`, `CARD()`, `BLINKS()` |

They only share names on `window`, so each one fits in its own file.

### The holograms

- A point is 9 numbers: position (3), normal (3), tone, seed, size. The part number of moving parts is hidden in the size (`size + 10 * part`).
- Tone chooses material: skin, hair, metal, lamp, ghost and so on. The numbers are explained in the shader.
- `LOOK` holds colours, zoom, angle and way of moving (`K`) for each hologram.
- **There is one small shader program per way of moving** (`KINDS`, `#define KK n`), built in the background. `HOLO.has(name, kind)` must be asked before drawing. Never merge them into one program: that made the first load take about 20 seconds.
- Ads are drawn at half speed on purpose.
- Quality drops automatically when the frame rate is low, down to 50%, and comes back.
- Random numbers are seeded per object, so each sculpture is the same on every load. Keep the order of calls inside an object.

### The stage

- 1280×800, scaled as one piece to fit the window. It is never stretched. The city fills whatever is left.
- Nothing may move when text changes. `FIT(el, max, min)` shrinks text to its fixed box. Use it for any text that varies.
- Three sections sideways (Cover, Featured, Upgrades), cards up and down, both in endless loops. The last card in each section is a sponsor.

---

## Target structure

A suggestion. Follow the boilerplate's conventions where they differ.

```
src/
  index.njk                     the magazine
  404.njk  403.njk              same layout, opens on the error
  _includes/
    magazine.njk                layout: head, screen check, stage, data, scripts
    magazine/                   card, babe, upgrade, sponsor, bill, toast, quick-dial, status-bar, too-small
  _data/cybabes/
    issue.json                  title, issue, month, cover lines, badges
    babes.json                  the four babes
    upgrades.json               the four reviews
    editors.json                the letter from the editors
    companies.json              name, class, colour, jingle, hologram
    ads.json                    the 24 ads
    sponsors.json               the three sponsor cards
    ticker.json                 news, prices, and what it says about the reader
    popups.json                 the 11 popups
    bill.json                   prices, line texts, refusals
    visionplus.json             countdown texts
    interface.json              status bar, Quick-Dial, 403, 404, buffering, too-small screen
    holograms.json              the LOOK table
  assets/css/style.css
  assets/js/
    holo-sculpt.js              the worker
    holo-render.js  city.js  sound.js  holo-page.js
    stage.js  bill.js  ads.js  ticker.js  popups.js  hud.js  deck.js  quick-dial.js  errors.js  reader.js
docs/
```

- Eleventy reads `_data/cybabes/ads.json` as `cybabes.ads`.
- Text in cards is written into the HTML by Nunjucks, not by JavaScript.
- Text that JavaScript needs is printed once as `<script type="application/json" id="cy-data">`. Escape `<` in it.
- The boilerplate bundles scripts from `SITE_WIDE_JS`. Everything except the worker can go there, in the order above. The worker must stay its own file.

### Text as short pieces

Mobile will show text one short piece at a time, with a line pointing at the hologram. Desktop must not be rebuilt for that, so store body text as a list:

```json
{
  "id": "dolly",
  "name": "Dolly Nine",
  "hologram": "dolly",
  "kicker": "Discontinued. Still running.",
  "specs": [
    { "label": "LEFT ARM", "text": "ex-Detroit police", "point": [0.9, -1.48, 0] }
  ],
  "body": [
    { "text": "Dolly's model was cancelled nine years ago. No parts, no updates, no helpline. So she shops around." }
  ]
}
```

`point` is optional. The babes' spec lines already have it (`data-a` in the prototype). Do not invent points for the other cards.

### Three things mobile will need later

Do not build mobile now, but do not block it either:

1. Text lives in data, apart from layout.
2. A hologram can be drawn in any box, not only on the stage. The "too small" screen already does this.
3. The number of ad slots is not fixed at 11.

---

## Steps

One step at a time. Each ends with a green `npm run build`, a commit, and a line to Daniel about what changed. **Stop and wait for Daniel after Shell, Styles and Launch.**

### Shell
1. Clone and detach the boilerplate, following its README. Ask Daniel for folder, repo and local domain if he has not said.
2. Remove what this site does not use. Make the magazine layout.
3. Put the prototype's CSS, HTML and scripts in as they are, only divided between layout, page and assets.

`window.ddStore` is defined in the boilerplate's `theme-init.njk`, which goes away. Keep a small version of it, and use it for the two stored values.

**Done when** the site looks and behaves like v15 on the local domain.

### Baseline
Before you change anything more, make a script in `scripts/` that opens a page in Chromium and saves:
- the position and size of every text box, button, ad, card and status bar field, on every card, on 403, 404, Quick-Dial, the open tab and VisionPlus
- a screenshot of each

Run it on `docs/design/cybabes-v15.html` and on the site. They should agree to within half a pixel. Ads are chosen at random, so give `Math.random` a fixed seed in the test. Do not compare hologram pixels: they move.

### Engine
Split the scripts into files. Start the worker from a real file instead of a blob. Keep the fallback for browsers where workers fail: it then loads the same file as a normal script.

**Done when** the baseline agrees, every hologram appears, and the frame rate has not dropped.

### Text
Move all text into the data files, one file at a time. Check the baseline after each.

**Done when** Daniel can change any text, ad, price or popup by editing JSON, and no copy is left in JavaScript or templates.

### Styles
The CSS is 15 rounds stacked on top of each other, with later blocks overriding earlier ones and 50 uses of `!important`. Make it one ordered file with one place per component. This is the riskiest step.

- Work component by component: stage, ads, cards, babes, status bar, ticker, bill, VisionPlus, popups, Quick-Dial, errors, too-small.
- Baseline after each. Look at the screenshots too: the numbers do not show colour.

**Done when** the baseline agrees and Daniel has compared before and after.

### Error pages
- `/404.html` and `/403.html` are real pages with the same layout. They open straight on the error.
- They are served at any address, so every path must start with `/`.
- Keys 3 and 4 still open them on top of the magazine. `#403` and `#404` still work.
- Opened on top of the magazine, the buttons go back to the card. On a real error page, "Take me home" and "Back to safety" go to `/`.

**Done when** a made-up address on the local domain gives status 404 and shows the presenter.

### Launch
- Title, description, Open Graph. Make the share image (1200×630) from a screenshot of the finished cover. Favicon from the prototype.
- `legal.njk`: say what is true. No tracking and no cookies. Two values are saved in the browser: the audio choice (`cybabes-audio`) and the unpaid tab (`cybabes-tab`). Fonts come from Google. Ask Daniel where the link should be.
- Rewrite the project part of `CLAUDE.md`.
- Go through *Must still work*.

**Deploy only when Daniel asks.** Hosting is Domeneshop: shared Apache, static files only.

---

## Must still work

| Area | Check |
|---|---|
| Navigation | Arrows, wheel, drag and touch. Both directions loop. Space and Page Up/Down turn cards. Tab moves focus between buttons |
| Keys | M Quick-Dial, F clock or frame rate, 3 and 4 errors, Esc closes |
| Ads | 5 wide, 6 tall. Never the same company twice in one format, never touching itself in the other. At most two huge logos, unless nothing else fits. One slot changes about every 7 seconds, never the one under the mouse |
| Buffering | Starts grey, takes the winner's colour, says "Sold" |
| Closing an ad | Rains popups. Closing one sometimes makes another. At most 30. All 11 are shown before any repeats |
| The tab | Adds up what the reader does, 20% tip included. Highest amount shown is ¤999,999.99, and it must fit. Comes back next visit plus 19.6% |
| Receipt | Printed line by line, total counted last. Fast repeated clicks do not break it |
| VisionPlus | After about 8 seconds, then every 2.5 to 3.3 minutes. The second time, the magazine turns grey for 12 seconds while the ads keep their colour |
| Babes | Status bar: Vanta takes the battery, Dolly the network name, Armitage the clock, Motoko the network. Nothing shifts |
| Stem | Stops at "this revi", waits, types the rest, then changes the facts. Once per visit. The counter says STEM 3/4 |
| Knees | The text you point at decides which knee is shown. Otherwise they take turns |
| Ticker | News about the reader enters outside the right edge. No jumps |
| Browser tab | "Still billing you" while the page is hidden. The time away is billed |
| Sound | Starts at the first click, on by default. ON, ANC (no rain, noise or hum), OFF. Remembered |
| Too small | Shown when the scale (the smaller of width/1280 and height/800) is under 0.42, or under 0.66 on a touch screen. Silent. "I'll squint" opens the magazine. `#small` shows it on a desktop |
| Reduced motion | `prefers-reduced-motion` gives still holograms and no typing or printing |
| No WebGL2 | The text can still be read, and pictures say "SIGNAL LOST" |

### Speed

| Measured with the prototype (v11 to v15) | Result |
|---|---|
| Daniel's PC (RX 6900 XT, Chrome) | 112 to 120 frames a second |
| Ads visible after load | within 4 seconds |
| Vanta visible after load | within 7 seconds |
| Google Pixel 7a, too-small screen | 85 to 90 frames a second |

The site must not be slower. Firefox, Safari and weaker laptops have never been tested: try Firefox at least, and report what you see. If you cannot test something, say so.

`FIT` measures text. Make sure it runs again when the web fonts have arrived.

---

## Looks like a mistake, but is not

| What | Why |
|---|---|
| Popups look like Windows 95 | They are ads nobody has managed to uninstall. No animation, system fonts |
| The targeting brackets ignore the popups | The system is too new to know what they are |
| The cursor is a ring, also over popups | It is not a cursor. It is where the reader's eyes are looking |
| Particles run through some ad text | Half-wild is the point. Do not tidy it up. Four places are already dimmed, and that is enough |
| The active ad's button swells | Allowed. It stays in the same place |
| Quick-Dial can never be unlocked | Pay to use |
| Paying the bill costs money | Yes |
| The review stops in the middle of a word | Stem takes over |
| Quick-Dial's angular frame is used nowhere else | It works because it is the exception |

## Do not add

- More glow, particles, glitch effects, frames or ads. The screen is full.
- An ENTER page, a loading page, a mouse trail or white flashes.
- Frameworks, animation libraries, 3D libraries or image files (the favicon and share image are fine).
- Analytics.

## Ask Daniel

- Project folder, repo name, public or private, and local domain
- Where the legal link goes
- Anything in the prototype that contradicts this brief
