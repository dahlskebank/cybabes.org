# CYBABES.org

**Chrome Culture Quarterly. Issue #412, July 2077. Your Body Is A Subscription!™**

A satirical magazine from the future, framed by ads nobody asked for. Every hologram, the rainy city and every sound is
made by code while you read. There are no images, videos or sound files, and no libraries.

Built with [Eleventy](https://www.11ty.dev/), WebGL2 and Web Audio. Best on a desktop.

## Run it

```bash
npm install
npm run build        # full build into _site/, every check included
npm run watch        # rebuild on every save
```

Needs Node.js `^22.22.0 || >=24.8.0`. On Linux or macOS, run `export NPM_CONFIG_SCRIPT_SHELL=/bin/bash` first (`.npmrc`
points npm at Git for Windows' bash). Serve `_site/` with Apache, or run `npm start` for Eleventy's own server.

## Keys

| Key | What it does |
|---|---|
| Arrows, wheel, drag | Turn pages. Both directions loop |
| M | Neural Quick-Dial |
| F | Frame rate instead of the clock |
| 3, 4 | Be refused, get lost |
| Esc | Close |

## Change the text

Every word is in `src/_data/cybabes/`. Edit the JSON, save, and `npm run watch` rebuilds the page.

| File | What it holds |
|---|---|
| `issue.json`, `editors.json` | The cover, and the letter from the editors |
| `babes.json`, `upgrades.json` | The four babes and the four reviews |
| `ads.json`, `companies.json`, `sponsors.json` | The 24 ads, who pays for them, and the full-page ads |
| `ticker.json`, `popups.json` | The news belt and what it says about the reader, and the popups |
| `bill.json`, `visionplus.json` | The tab with its prices, and the eyes that expire |
| `legal.json` | The legal popup, by Joi Yutani. Its facts must be true: `npm run check:live` tests them |
| `interface.json` | Status bar, Quick-Dial, 403, 404, buffering ads, too-small screen |
| `holograms.json` | How each hologram looks and moves. Tuned by hand: change with care |

`npm run check:data` (also part of the build) tells you if a name in one file doesn't match another.

## Where things are

| What | Where |
|---|---|
| The approved prototype, v15 | `docs/design/` |
| How it got there: the first prototype, and v02 to v14. Download one and open it in a browser | `docs/design/previous_iterations/` |
| The brief | `docs/briefs/cybabes.md` |
| Which film or game each joke comes from (spoilers) | `docs/references.md` |
| Deploy guide | `docs/deploy.md` |

## License

[WTFPL](http://www.wtfpl.net/). Built by [Daniel Dahl](https://danieldahl.com).
