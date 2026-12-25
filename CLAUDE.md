# CLAUDE.md

## This project

**cybabes.org**: a satirical magazine from 2077, "CYBABES, Chrome Culture Quarterly". One page framed by fake ads, packed
with film and game references. Every picture and sound is made by code: no image, video or sound files, no libraries.

- **The brief is docs/briefs/cybabes.md. Read it first.** The rule that matters: move the prototype, don't rewrite it.
  `docs/design/cybabes-v15.html` is the approved original; if anything disagrees with it, the prototype wins.
  Something that looks like a mistake probably isn't: see the table at the end of the brief.
- **Never give a class, id or data attribute a name with `ad`, `ads`, `banner` or `sponsor` in it.** Real ad blockers hide such
  elements by name (it blanked the whole site on 2026-12-24). The fake ads are called `hype`: `.hype`, `.hype-top`, `.hypecard`.
- Where each joke comes from: docs/references.md. Daniel polishes all copy himself; don't rewrite it.
- **Live since 25 Dec 2026** at `https://cybabes.org`. Laragon serves `_site/` at the same address when the hosts line is on. Daniel
  switches that line on and off, so look in the hosts file before you say which of the two you tested.
- Not version 1.0.0 until the mobile version is done (Daniel, 25 Dec 2026). What is decided, ready and open for mobile: docs/briefs/mobile.md.
- `noindexSite` stays `true` until Daniel says otherwise.
- Public repo. Tracked files must never hold server users, server paths or credentials.
- Cloned from Daniel's dfault boilerplate (remote `boilerplate`, fetch only). Bootstrap and the boilerplate's whole interface are removed.
- Changed from the brief by Daniel: no legal page. It becomes a popup in the style of the Neural Quick-Dial, in its angular frame, hosted by a new
  hologram: **Joi Yutani** (Joi from Blade Runner 2049, with Red Dwarf's H on her forehead). She replaces Trish, by name too.
- `npm run baseline` compares the built site with v15: position, style and pixels of every state. Run it after every change
  that shouldn't be visible.

## Commands

- Dev loop: `npm run watch` (`eleventy --watch`), then open the project's local domain. Laragon (Apache) serves `_site/`,
  so the generated `.htaccess` applies as on the live host. Don't point Daniel at `npm start` or localhost:8080.
- `npm run build`: check:root → check:data → lint:css → lint:js → clean (deletes `_site/`) → eleventy → html-validate → check:refs → minify.
  Any failure exits non-zero (stylelint uses 2). It rewrites `_site/`, so while another session is working, build into a scratch folder instead:
  `npx @11ty/eleventy --output=_temp/build-<name>`, then `npx html-validate "_temp/build-<name>/**/*.html"` and
  `node scripts/check-refs.js _temp/build-<name>`. Keep that folder inside the project: html-validate finds
  `.htmlvalidate.json` / `.htmlvalidateignore` from the checked files' folders, so a folder outside it is validated
  with the default rules (hundreds of false errors).
- Single checks: `npm run lint:css`, `npm run lint:js`, `npm run validate` (html-validate on `_site/`), `npm run check:refs`.
- `npm run baseline` (after a build, 40 s): the site against v15 in 46 frozen states. `--only=cards,ads`, `--fresh`, `--self`: see the
  top of scripts/baseline.mjs. Pictures land in `_temp/baseline/`.
  Daniel has been rewriting copy since 25 Dec 2026, so differences in texts, and in the size of boxes around them, are his. Leave them.
- `npm run check:live` (35 s): sound, storage, ad blocker, error addresses, workers, no WebGL2, on a real clock.
- `npm run bump:patch|minor|major`: bumps the footer version in site.json, plus package.json and package-lock.json.
- Deploy only when Daniel asks. `npm run deploy` = build + `deploy.sh` (lftp `mirror --delete` to production);
  `DRY_RUN=1 ./deploy.sh _site` previews it. lftp hangs in a shell without a terminal (Claude's): use the additive
  `npm run deploy:batch` (`node scripts/deploy-batch.mjs`) and its printed sftp command. See docs/deploy.md.

## Conventions

- **Educational comments.** Daniel is learning Eleventy: explain non-obvious Eleventy/Nunjucks/Apache choices
  where they're made, in the style of the existing comment blocks. Keep comments true when the code changes.
- All copy is in `src/_data/cybabes/*.json`: cards by way of Nunjucks, the rest by way of `DATA` (magazine/data.njk → data.js). No text in
  scripts or templates. `{words}` in braces are filled in by `SAY()`.
- `src/_data/site.json` is the one config file. A new switch gets a `_comment_<key>` beside it.
- Site-wide JS: one line in `SITE_WIDE_JS` (eleventy.config.js), in that order. Bundled scripts use `window.ddStore`, not `localStorage`.
- What the magazine's scripts share sits on `window.CY` (made in stage.js) or is one of the prototype's globals (`HOLO`, `CITY`, `SND`,
  `HoloAd`, `BILL`, `TELL` …). Everything else is private to its file.
- Copy from the WebGL canvas once per frame (`flush()` in holo-render.js). Firefox reads back the whole canvas for every copy:
  one copy per hologram gave 44 fps, one per frame gives 120.
- Tabs for indentation (.editorconfig). Prettier never formats `.njk` (many aren't HTML: `.htaccess`, robots.txt) or `.md` (hand-formatted); both are in `.prettierignore`, and so are the scripts and styles that came from the prototype.

## Where files go

Top-level folders: `src/` (the only Eleventy input), `scripts/`, `docs/`, `tests/`, `archive/`, `_temp/`,
plus tool dirs (`.vscode/`, `.claude/`, `.superpowers/`). Create these when needed. Root files are config,
entry points, README.md, CLAUDE.md and LICENSE only. Ask before adding anything else to the root.

| What | Where |
|---|---|
| Scratch: downloads, unzipped exports, mockups, screenshots, test output, one-off scripts | `_temp/<topic>/` (ignored) |
| Deploy batch file and deploy logs | `_temp/deploy/` (ignored) |
| Brief: the ask, incl. incoming SPEC / `*-handoff.md` from Claude App or Claude Design | `docs/briefs/<topic>.md` (living) |
| Spec / design doc · implementation plan | `docs/superpowers/specs/…` · `docs/superpowers/plans/…` (superpowers defaults) |
| Review or audit | `docs/reviews/YYYY-MM-DD-<subject>.md` |
| Handoff to a later session (snapshot) · living explainer for another reader | `docs/handoffs/YYYY-MM-DD-<topic>.md` · `docs/handoffs/<subject>.md` |
| Living topic doc (deploy guide, how X works) | `docs/<topic>.md` |
| Design export (Claude Design `design_handoff_*`) | `docs/design/<export-name>/`, unchanged |
| Reference: third-party docs, API notes, client copy | `docs/reference/<source>/` |
| Script whose output is committed | `scripts/<verb-noun>.mjs` |
| Decisions · ideas | `docs/decisions.md` (`## YYYY-MM-DD — decision`, newest first) · `docs/ideas.md` |

- Never put docs, plans or scratch inside `src/`: Eleventy builds and publishes almost everything there.
- `_temp/` is disposable. Project-wide Grep/Glob skip it (it's gitignored), so name the path to search it.
  Before a tracked file cites something in `_temp/`, move that thing into `docs/`.
- Move incoming files; don't copy them.
- `docs/` is pushed with the repo. If `git remote -v` points at a public repo, never write server users,
  server paths, credentials or customer data into `docs/`; keep such material in `_temp/` (ignored).
- Orientation for a new session belongs in this file, not in a HANDOFF.md.
- A finished review is saved in `docs/reviews/` (or in the ignored `_temp/reviews/` when it holds material that must not be public); memory may point to it but never replaces it.
- Backups, runtime data and heavy binary masters live outside the project in `.data/<project>/` beside the project folders (on Daniel's machine: `E:/www/.data/<project>/`; see README → Runtime data).
