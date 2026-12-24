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

## Where things are

| What | Where |
|---|---|
| The approved prototype, and an early one with drafts for later sections | `docs/design/` |
| The brief | `docs/briefs/cybabes.md` |
| Which film or game each joke comes from (spoilers) | `docs/references.md` |
| Deploy guide | `docs/deploy.md` |

## License

[WTFPL](http://www.wtfpl.net/). Built by [Daniel Dahl](https://danieldahl.com).
